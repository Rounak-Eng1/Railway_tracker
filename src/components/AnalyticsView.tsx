'use client';

import React, { useState, useEffect } from 'react';
import { JourneyAnalyticsData, ElevationPoint } from '../lib/types';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, Mountain, Gauge, Award, Loader2 } from 'lucide-react';

interface AnalyticsViewProps {
  analytics: JourneyAnalyticsData;
  trainId?: string;
}

export const AnalyticsView: React.FC<AnalyticsViewProps> = ({ analytics, trainId }) => {
  const [liveElevation, setLiveElevation] = useState<ElevationPoint[]>(analytics.elevationProfile);
  const [elevationSource, setElevationSource] = useState<string>('Estimated');
  const [isLoadingElevation, setIsLoadingElevation] = useState(false);
  const [peakElevation, setPeakElevation] = useState(analytics.highestElevationMeters);

  useEffect(() => {
    if (!trainId) return;
    setIsLoadingElevation(true);
    fetch(`/api/elevation/${trainId}`)
      .then((r) => r.json())
      .then((json) => {
        if (json?.success && Array.isArray(json.data) && json.data.length > 0) {
          setLiveElevation(json.data);
          setElevationSource(json.source || 'OpenTopography');
          const peak = Math.max(...json.data.map((p: ElevationPoint) => p.elevationMeters));
          setPeakElevation(peak);
        }
      })
      .catch(() => {})
      .finally(() => setIsLoadingElevation(false));
  }, [trainId]);

  const terrainColor = (type?: string) => {
    switch (type) {
      case 'ghat_section': return '#8b5cf6';
      case 'plateau': return '#f59e0b';
      case 'hilly': return '#10b981';
      default: return '#0284c7';
    }
  };

  return (
    <div className="space-y-8">
      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-panel rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
            <span>Average Speed</span>
            <Gauge className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {analytics.averageSpeedKmh} <span className="text-sm font-semibold text-slate-500">km/h</span>
          </div>
          <div className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">High-Speed Corridor</div>
        </div>

        <div className="glass-panel rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
            <span>Max Delay</span>
            <TrendingUp className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-600 dark:text-amber-400">
            +{analytics.maxDelayMinutes} <span className="text-sm font-semibold text-slate-500">mins</span>
          </div>
          <div className="text-xs text-slate-500">Peak delay recorded</div>
        </div>

        <div className="glass-panel rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
            <span>Time Recovered</span>
            <Award className="w-4 h-4 text-teal-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-teal-600 dark:text-teal-400">
            -{analytics.bestRecoveryMinutes} <span className="text-sm font-semibold text-slate-500">mins</span>
          </div>
          <div className="text-xs text-slate-500">Best time saved</div>
        </div>

        <div className="glass-panel rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold uppercase text-slate-400">
            <span>Peak Elevation</span>
            <Mountain className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100">
            {peakElevation} <span className="text-sm font-semibold text-slate-500">m</span>
          </div>
          <div className="text-xs text-indigo-500 font-semibold">
            {isLoadingElevation ? 'Fetching from OpenTopography…' : `Source: ${elevationSource}`}
          </div>
        </div>
      </div>

      {/* Delay Trend Chart */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4 border border-slate-200/80 dark:border-slate-800">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Station Delay History & Trend</h3>
          <p className="text-xs text-slate-500">Delay progression at each operational halt</p>
        </div>
        <div className="h-64 sm:h-72 w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={analytics.delayTrend}>
              <defs>
                <linearGradient id="delayGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="stationCode" stroke="#94a3b8" fontSize={11} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="m" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', color: '#fff' }}
                formatter={(v: any) => [`${v} min`, 'Delay']}
              />
              <Area type="monotone" dataKey="delayMinutes" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#delayGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Elevation Profile — real OpenTopography data */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-4 border border-slate-200/80 dark:border-slate-800">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Route Elevation Profile</h3>
            <p className="text-xs text-slate-500">
              Real SRTM 30m topography via{' '}
              <span className="font-semibold text-indigo-500">OpenTopography API</span> — sampled along the full corridor
            </p>
          </div>
          {isLoadingElevation && (
            <div className="flex items-center space-x-1.5 text-xs text-slate-400 font-semibold">
              <Loader2 className="w-4 h-4 animate-spin text-indigo-500" />
              <span>Loading SRTM data…</span>
            </div>
          )}
        </div>

        {/* Terrain type legend */}
        <div className="flex flex-wrap gap-3 text-[11px] font-semibold">
          {[
            { label: 'Plains', color: '#0284c7' },
            { label: 'Hilly', color: '#10b981' },
            { label: 'Plateau', color: '#f59e0b' },
            { label: 'Ghat Section', color: '#8b5cf6' },
          ].map((t) => (
            <div key={t.label} className="flex items-center space-x-1.5">
              <div className="w-3 h-3 rounded-full" style={{ background: t.color }} />
              <span className="text-slate-500">{t.label}</span>
            </div>
          ))}
        </div>

        <div className="h-64 sm:h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={liveElevation}>
              <defs>
                <linearGradient id="elevationGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0284c7" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis dataKey="distanceKm" stroke="#94a3b8" fontSize={11} tickLine={false} unit="km" />
              <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="m" />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #334155', borderRadius: '12px', color: '#fff' }}
                formatter={(v: any, _: any, p: any) => [
                  `${v} m ${p.payload?.stationName ? `(${p.payload.stationName})` : ''}`,
                  'Elevation',
                ]}
              />
              <Area
                type="monotone"
                dataKey="elevationMeters"
                stroke="#0284c7"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#elevationGradient)"
                dot={(props: any) => {
                  const { cx, cy, payload } = props;
                  const color = terrainColor(payload?.terrainType);
                  return <circle key={`dot-${cx}-${cy}`} cx={cx} cy={cy} r={payload?.stationName ? 5 : 3} fill={color} stroke="white" strokeWidth={1.5} />;
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
