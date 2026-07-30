'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, History, Search, Train, X } from 'lucide-react';
import { searchTrainCatalog, TRAIN_CATALOG } from '../lib/trainCatalog';
import { TrainCatalogItem } from '../lib/types';

interface TrainSearchProps {
  isOpen: boolean;
  onClose: () => void;
}

export const TrainSearch: React.FC<TrainSearchProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TrainCatalogItem[]>([]);
  const [recentSearches, setRecentSearches] = useState<TrainCatalogItem[]>([]);
  const router = useRouter();

  useEffect(() => {
    const saved = localStorage.getItem('railgaadi_recent');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = window.setTimeout(() => {
      setResults(searchTrainCatalog(query));
    }, 200);

    return () => window.clearTimeout(timer);
  }, [query]);

  if (!isOpen) return null;

  const handleSelectTrain = (train: TrainCatalogItem) => {
    const updated = [train, ...recentSearches.filter((item) => item.id !== train.id)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('railgaadi_recent', JSON.stringify(updated));
    onClose();
    router.push(`/train/${train.id}`);
  };

  const renderTrainRow = (train: TrainCatalogItem, accent: 'sky' | 'teal' = 'sky') => (
    <button
      key={train.id}
      onClick={() => handleSelectTrain(train)}
      className="group flex w-full items-center justify-between rounded-xl border border-transparent p-3 text-left transition-colors hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-800 dark:hover:bg-slate-800/70"
    >
      <div className="flex min-w-0 items-center space-x-3">
        <div className={`flex h-9 w-12 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
          accent === 'teal'
            ? 'bg-teal-500/10 text-teal-700 dark:text-teal-300'
            : 'bg-sky-500/10 text-sky-700 dark:text-sky-300'
        }`}>
          {train.number}
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-slate-800 group-hover:text-sky-700 dark:text-slate-200 dark:group-hover:text-sky-300">
            {train.name}
          </div>
          <div className="truncate text-xs text-slate-500">
            {train.origin.name} to {train.destination.name}
          </div>
        </div>
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-sky-600" />
    </button>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/60 px-4 pt-16 backdrop-blur-sm">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center space-x-3 border-b border-slate-200 p-4 dark:border-slate-800">
          <Search className="h-5 w-5 text-sky-600" />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by train number, name, or station"
            className="flex-1 bg-transparent text-base font-medium text-slate-800 outline-none placeholder:text-slate-400 dark:text-slate-100"
            autoFocus
          />
          {query && (
            <button onClick={() => setQuery('')} className="rounded-lg p-1 hover:bg-slate-100 dark:hover:bg-slate-800">
              <X className="h-4 w-4 text-slate-400" />
            </button>
          )}
          <button onClick={onClose} className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            Esc
          </button>
        </div>

        <div className="max-h-[60vh] space-y-4 overflow-y-auto p-4">
          {!query && recentSearches.length > 0 && (
            <section>
              <div className="mb-2 flex items-center space-x-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                <History className="h-3.5 w-3.5" />
                <span>Recent searches</span>
              </div>
              <div className="space-y-1">{recentSearches.map((train) => renderTrainRow(train))}</div>
            </section>
          )}

          {!query && (
            <section>
              <div className="mb-2 flex items-center space-x-2 text-xs font-bold uppercase tracking-wide text-slate-400">
                <Train className="h-3.5 w-3.5" />
                <span>Popular trains</span>
              </div>
              <div className="space-y-1">{TRAIN_CATALOG.slice(0, 4).map((train) => renderTrainRow(train, 'teal'))}</div>
            </section>
          )}

          {query && results.length > 0 && (
            <div className="space-y-1">{results.map((train) => renderTrainRow(train))}</div>
          )}

          {query && results.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              <p className="text-base font-semibold">No trains found for "{query}"</p>
              <p className="mt-1 text-xs">Try a train number such as 12951 or 12301.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
