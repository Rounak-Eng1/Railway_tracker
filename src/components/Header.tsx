'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Moon, Search, Sun, Train } from 'lucide-react';

interface HeaderProps {
  onOpenSearch: () => void;
  favouriteCount?: number;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSearch }) => {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    setIsDark((current) => {
      const next = !current;
      document.documentElement.classList.toggle('dark', next);
      return next;
    });
  };

  return (
    <header className="sticky top-0 z-40 flex w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 py-3 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-950/95 sm:px-8">
      <Link href="/" className="flex items-center space-x-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
          <Train className="h-6 w-6" />
        </div>
        <div>
          <span className="text-xl font-extrabold tracking-tight text-slate-950 dark:text-slate-50">
            RailGaadi
          </span>
          <span className="ml-2 hidden rounded-full border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 sm:inline-block">
            Live rail status
          </span>
        </div>
      </Link>

      <div className="flex items-center space-x-2 sm:space-x-4">
        <button
          onClick={onOpenSearch}
          className="flex items-center space-x-2 rounded-xl border border-slate-200 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Search className="h-4 w-4 text-slate-400" />
          <span className="hidden md:inline">Search train...</span>
          <span className="md:hidden">Search</span>
          <kbd className="hidden rounded border border-slate-300 bg-white px-1.5 py-0.5 text-xs text-slate-400 dark:border-slate-700 dark:bg-slate-950 lg:inline-block">
            Ctrl K
          </kbd>
        </button>

        <button
          onClick={toggleTheme}
          className="rounded-xl p-2 text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900"
          title="Toggle theme"
        >
          {isDark ? <Sun className="h-5 w-5 text-amber-500" /> : <Moon className="h-5 w-5 text-slate-600" />}
        </button>
      </div>
    </header>
  );
};
