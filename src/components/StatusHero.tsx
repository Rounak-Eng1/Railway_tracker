'use client';

import React, { useEffect, useState } from 'react';
import { Clock, Navigation, RefreshCw, ShieldCheck } from 'lucide-react';
import { LiveJourneyState } from '../lib/types';

interface StatusHeroProps {
  journey: LiveJourneyState;
  onRefresh: () => void;
  isRefreshing?: boolean;
}

export const StatusHero: React.FC<StatusHeroProps> = ({ journey, onRefresh, isRefreshing = false }) => {
  const [lastUpdateTime, setLastUpdateTime] = useState<string>('Pending');

  useEffect(() => {
    setLastUpdateTime(new Date(journey.providerUpdatedAt).toLocaleTimeString());
  }, [journey.providerUpdatedAt]);

  const getBadgeStyle = () => {
    switch (journey.delayStatus) {
      case 'on_time':
      case 'early':
        return 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30';
      case 'slight_delay':
      case 'delayed':
        return 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30';
      default:
        return 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30';
    }
  };

  const delayText = journey.currentDelayMinutes <= 0
    ? 'On time'
    : `${journey.currentDelayMinutes} min late`;

  return (
    <section className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-7">
      <div className="absolute inset-x-0 top-0 h-1 bg-sky-700" />

      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold tracking-wide text-white dark:bg-slate-100 dark:text-slate-900">
              {journey.train.number}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
              {journey.train.type}
            </span>
            <div className="flex items-center space-x-1.5 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>Live status</span>
            </div>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-3xl">
            {journey.train.name}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
            <span>{journey.train.origin.name} ({journey.train.origin.code})</span>
            <span>to</span>
            <span>{journey.train.destination.name} ({journey.train.destination.code})</span>
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className={`flex items-center space-x-2 rounded-xl border px-4 py-2 text-sm font-semibold ${getBadgeStyle()}`}>
            <Clock className="h-4 w-4" />
            <span>{delayText}</span>
          </div>

          <button
            onClick={onRefresh}
            disabled={isRefreshing}
            className="rounded-xl bg-slate-100 p-2.5 text-slate-600 transition-colors hover:bg-slate-200 disabled:opacity-50 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Refresh status"
          >
            <RefreshCw className={`h-5 w-5 ${isRefreshing ? 'animate-spin text-sky-600' : ''}`} />
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-4 dark:border-slate-800/70 dark:bg-slate-950/40">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Current position</div>
          <div className="mt-1 flex min-w-0 items-center space-x-2 text-lg font-bold text-slate-800 dark:text-slate-100">
            <Navigation className="h-4 w-4 shrink-0 text-sky-600" />
            <span className="truncate">Near {journey.currentStation?.name || 'in transit'}</span>
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Speed: {journey.position.speedKmh} km/h</div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-4 dark:border-slate-800/70 dark:bg-slate-950/40">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Next station</div>
          <div className="mt-1 truncate text-lg font-bold text-slate-800 dark:text-slate-100">
            {journey.nextStation.station.name}
          </div>
          <div className="mt-0.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
            ETA {journey.nextStation.eta} ({journey.nextStation.station.code})
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/70 bg-slate-50 p-4 dark:border-slate-800/70 dark:bg-slate-950/40">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400">Destination ETA</div>
          <div className="mt-1 text-lg font-bold text-slate-800 dark:text-slate-100">
            {journey.destinationEta}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">{journey.distanceRemainingKm} km remaining</div>
        </div>
      </div>

      <div className="mt-5 space-y-2">
        <div className="flex justify-between text-xs font-semibold text-slate-500">
          <span>{journey.distanceCoveredKm} km covered ({journey.completionPercent}%)</span>
          <span>Total {journey.train.totalDistanceKm} km</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div className="h-full rounded-full bg-sky-700 transition-all duration-700 ease-out" style={{ width: `${journey.completionPercent}%` }} />
        </div>
      </div>

      <div className="mt-5 flex flex-col gap-2 border-t border-slate-200/70 pt-4 text-xs text-slate-400 dark:border-slate-800/70 sm:flex-row sm:items-center sm:justify-between">
        <span suppressHydrationWarning>Last update: {lastUpdateTime}</span>
        <span>Confidence: <span className="font-semibold capitalize text-slate-600 dark:text-slate-300">{journey.position.confidence}</span></span>
      </div>
    </section>
  );
};
