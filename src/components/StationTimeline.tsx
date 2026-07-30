'use client';

import React from 'react';
import { AlertCircle, CheckCircle2, Circle, MapPin } from 'lucide-react';
import { StopEvent } from '../lib/types';

interface StationTimelineProps {
  stops: StopEvent[];
}

export const StationTimeline: React.FC<StationTimelineProps> = ({ stops }) => {
  return (
    <section className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/80 sm:p-7">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Station progression</h2>
          <p className="mt-0.5 text-xs text-slate-500">Stops, platforms, and expected timing</p>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {stops.length} stops
        </span>
      </div>

      <div className="relative space-y-5 pl-6 before:absolute before:left-3 before:top-3 before:bottom-3 before:w-px before:bg-slate-200 dark:before:bg-slate-800 sm:pl-8 sm:before:left-4">
        {stops.map((stop) => {
          const isCompleted = stop.status === 'completed';
          const isCurrent = stop.status === 'current';
          const isDelayed = stop.delayArrivalMinutes > 5;

          return (
            <div key={stop.station.code} className="relative">
              <div
                className={`absolute top-2 flex h-6 w-6 items-center justify-center rounded-full ${
                  isCurrent
                    ? '-left-[1.85rem] bg-sky-700 text-white ring-4 ring-sky-700/15 sm:-left-[2.15rem]'
                    : isCompleted
                      ? '-left-[1.85rem] bg-emerald-600 text-white sm:-left-[2.15rem]'
                      : '-left-[1.85rem] border border-slate-300 bg-slate-100 text-slate-400 dark:border-slate-700 dark:bg-slate-800 sm:-left-[2.15rem]'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : isCurrent ? (
                  <MapPin className="h-3.5 w-3.5" />
                ) : (
                  <Circle className="h-3 w-3 fill-current" />
                )}
              </div>

              <div
                className={`rounded-xl border p-4 transition-colors ${
                  isCurrent
                    ? 'border-sky-300 bg-sky-50 dark:border-sky-800 dark:bg-sky-950/30'
                    : 'border-slate-200/70 bg-slate-50/70 hover:bg-white dark:border-slate-800/70 dark:bg-slate-950/30 dark:hover:bg-slate-800/50'
                }`}
              >
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-base font-bold text-slate-900 dark:text-slate-100">{stop.station.name}</span>
                      <span className="font-mono text-xs font-semibold text-slate-400">({stop.station.code})</span>
                      {isCurrent && (
                        <span className="rounded bg-sky-700 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                          Current
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span>{stop.distanceFromOriginKm} km from origin</span>
                      <span>Platform {stop.platform || 'TBD'}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">Scheduled</div>
                      <div className="mt-0.5 text-slate-600 dark:text-slate-400">{stop.scheduledArrival} / {stop.scheduledDeparture}</div>
                    </div>

                    <div>
                      <div className="text-[10px] font-bold uppercase text-slate-400">Expected</div>
                      <div className={`mt-0.5 font-bold ${isDelayed ? 'text-amber-700 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'}`}>
                        {stop.actualArrival} / {stop.actualDeparture}
                      </div>
                    </div>

                    {isDelayed && (
                      <span className="flex items-center gap-1 rounded-lg border border-amber-500/20 bg-amber-500/10 px-2 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300">
                        <AlertCircle className="h-3.5 w-3.5" />
                        +{stop.delayArrivalMinutes}m
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
