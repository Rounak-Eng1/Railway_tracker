'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { getLiveJourneyState } from '../../../lib/liveStatusEngine';
import { StatusHero } from '../../../components/StatusHero';
import { StationTimeline } from '../../../components/StationTimeline';
import { Train, ShieldCheck, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ShareJourneyPage() {
  const params = useParams();
  const slug = (params?.slug as string) || '';
  const trainNumber = slug.replace('jrn_', '') || '12951';

  // Find train or default to Rajdhani
  const trainId = trainNumber === '12301' ? 'trn_12301' : 'trn_12951';
  const journey = getLiveJourneyState(trainId);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="w-full glass-panel border-b px-4 py-3 sm:px-8 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-teal-400 flex items-center justify-center text-white font-bold">
            <Train className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-lg text-slate-900 dark:text-slate-100">RailGaadi</span>
        </div>

        <Link
          href={`/train/${journey.train.id}`}
          className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-bold text-xs flex items-center space-x-1.5 shadow-md shadow-sky-500/20"
        >
          <span>Open Full Interactive App</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="p-4 rounded-2xl bg-sky-500/10 border border-sky-500/20 text-sky-700 dark:text-sky-300 text-xs font-semibold flex items-center space-x-2">
          <ShieldCheck className="w-4 h-4 text-sky-500" />
          <span>Shared Read-Only Live Tracking Snapshot</span>
        </div>

        <StatusHero journey={journey} onRefresh={() => {}} />
        <StationTimeline stops={journey.stops} />
      </main>
    </div>
  );
}
