'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, MapPin, Navigation, Search, ShieldCheck } from 'lucide-react';
import { Header } from '../components/Header';
import { TrainSearch } from '../components/TrainSearch';
import { TRAIN_CATALOG } from '../lib/trainCatalog';
import { TrainCatalogItem } from '../lib/types';

export default function DashboardPage() {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [recentTrains, setRecentTrains] = useState<TrainCatalogItem[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('railgaadi_recent');
    if (saved) {
      try {
        setRecentTrains(JSON.parse(saved));
      } catch {
        setRecentTrains(TRAIN_CATALOG.slice(0, 3));
      }
    } else {
      setRecentTrains(TRAIN_CATALOG.slice(0, 3));
    }
  }, []);

  const quickAccess = recentTrains.length > 0 ? recentTrains : TRAIN_CATALOG.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header onOpenSearch={() => setIsSearchOpen(true)} />
      <TrainSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:py-12 space-y-10">
        <section className="max-w-3xl space-y-5">
          <div className="inline-flex items-center space-x-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold uppercase tracking-wide text-slate-600 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            <span>Indian Railways Operations View</span>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-bold tracking-tight text-slate-950 dark:text-slate-50 sm:text-5xl">
              Live train status and route monitoring
            </h1>
            <p className="text-base text-slate-600 dark:text-slate-400 sm:text-lg">
              Search a train to review its current position, station progression, delay status, route map, weather, and elevation profile.
            </p>
          </div>

          <button
            onClick={() => setIsSearchOpen(true)}
            className="flex w-full max-w-2xl items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-colors hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-500"
          >
            <div className="flex min-w-0 items-center space-x-3 text-slate-400">
              <Search className="h-5 w-5 shrink-0 text-sky-600" />
              <span className="truncate text-left text-base font-medium text-slate-500 dark:text-slate-400 sm:text-lg">
                Search by train number or name
              </span>
            </div>
            <span className="ml-3 rounded-xl bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-sky-700">
              Track
            </span>
          </button>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quick access</h2>
            <p className="text-xs text-slate-500">Recently viewed and frequently checked corridors</p>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {quickAccess.slice(0, 3).map((train) => (
              <Link
                key={train.id}
                href={`/train/${train.id}`}
                className="group flex flex-col justify-between space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all hover:border-sky-300 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900/80 dark:hover:border-sky-800"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1 text-xs font-bold tracking-wide text-sky-700 dark:text-sky-300">
                      {train.number}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-500 dark:bg-slate-800">
                      {train.type}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-lg font-bold text-slate-900 transition-colors group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-300">
                      {train.name}
                    </h3>
                    <div className="mt-2 flex items-center space-x-1.5 text-xs text-slate-500">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                      <span>{train.origin.name} to {train.destination.name}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-slate-200/60 pt-3 text-xs font-semibold text-sky-700 dark:border-slate-800/60 dark:text-sky-300">
                  <span>Open status</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 pt-2 md:grid-cols-3">
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-500/10 text-sky-600">
              <Navigation className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Route map</h3>
            <p className="text-xs leading-relaxed text-slate-500">
              Follow the train marker, route geometry, and station status on MapTiler and MapLibre.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Delay analytics</h3>
            <p className="text-xs leading-relaxed text-slate-500">
              Review arrival logs, delay trend, recovery, and route progress in one place.
            </p>
          </div>

          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <MapPin className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">Corridor context</h3>
            <p className="text-xs leading-relaxed text-slate-500">
              Check weather and notable route geography for the current corridor.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
