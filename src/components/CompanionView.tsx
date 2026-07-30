'use client';

import React, { useState } from 'react';
import { WeatherCardData, CompanionFeature } from '../lib/types';
import { CloudRain, Compass, Wind, Droplets, MapPin, Landmark, Mountain, Waves, Navigation } from 'lucide-react';

interface CompanionViewProps {
  currentWeather: WeatherCardData;
  nextStationWeather: WeatherCardData;
  destinationWeather: WeatherCardData;
  companionFeatures: CompanionFeature[];
}

export const CompanionView: React.FC<CompanionViewProps> = ({
  currentWeather,
  nextStationWeather,
  destinationWeather,
  companionFeatures,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredFeatures =
    selectedCategory === 'all'
      ? companionFeatures
      : companionFeatures.filter((f) => f.category === selectedCategory);

  const getCategoryIcon = (category: CompanionFeature['category']) => {
    switch (category) {
      case 'river':
        return <Waves className="w-5 h-5 text-blue-500" />;
      case 'mountain':
        return <Mountain className="w-5 h-5 text-amber-600" />;
      case 'bridge':
      case 'tunnel':
        return <Navigation className="w-5 h-5 text-indigo-500" />;
      case 'attraction':
      default:
        return <Landmark className="w-5 h-5 text-teal-500" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Weather Strip Header */}
      <div>
        <div className="flex items-center space-x-2">
          <CloudRain className="w-5 h-5 text-sky-500" />
          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Live Weather Ahead</h2>
        </div>
        <p className="text-xs text-slate-500 mt-1">Real-time weather along your train's journey path</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
          {[
            { label: 'Current Train Location', data: currentWeather },
            { label: 'Next Station Weather', data: nextStationWeather },
            { label: 'Destination Weather', data: destinationWeather },
          ].map((item, idx) => (
            <div
              key={idx}
              className="glass-panel rounded-3xl p-5 border border-slate-200/80 dark:border-slate-800 space-y-3 relative overflow-hidden"
            >
              <div className="text-xs font-bold uppercase text-slate-400">{item.label}</div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-bold text-slate-900 dark:text-slate-100">{item.data.locationName}</div>
                  <div className="text-3xl font-black text-slate-900 dark:text-slate-100 mt-1">
                    {item.data.tempCelsius}°C
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{item.data.condition}</div>
                </div>
                <div className="text-4xl flex items-center justify-center">
                  {typeof item.data.icon === 'string' && item.data.icon.startsWith('http') ? (
                    <img src={item.data.icon} alt={item.data.condition} className="w-12 h-12 object-contain" />
                  ) : (
                    <span>{item.data.icon || '☀️'}</span>
                  )}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/60 dark:border-slate-800/60 flex items-center justify-between text-xs text-slate-500">
                <div className="flex items-center space-x-1">
                  <Droplets className="w-3.5 h-3.5 text-sky-500" />
                  <span>{item.data.humidityPercent}% Humidity</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Wind className="w-3.5 h-3.5 text-slate-400" />
                  <span>{item.data.windSpeedKmh} km/h</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Nearby Corridor Features Explorer */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-200/80 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <Compass className="w-5 h-5 text-teal-500" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Smart Corridor Companion</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">Discover famous rivers, mountain passes, long bridges & landmarks along the train route</p>
          </div>

          {/* Category Chips */}
          <div className="flex flex-wrap gap-2">
            {['all', 'river', 'mountain', 'bridge', 'attraction'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                  selectedCategory === cat
                    ? 'bg-sky-500 text-white shadow-md shadow-sky-500/20'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFeatures.map((feat) => (
            <div
              key={feat.id}
              className="p-4 rounded-2xl bg-slate-50/60 dark:bg-slate-900/40 border border-slate-200/60 dark:border-slate-800/60 hover:border-sky-300 dark:hover:border-sky-800 transition-all flex items-start space-x-3.5 group"
            >
              <div className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm group-hover:scale-105 transition-transform">
                {getCategoryIcon(feat.category)}
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 dark:text-slate-100 text-base">{feat.name}</div>
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-800 text-slate-500">
                    {feat.category}
                  </span>
                </div>
                <p className="text-xs text-slate-500 line-clamp-2">{feat.description}</p>
                <div className="text-[11px] font-medium text-sky-600 dark:text-sky-400 flex items-center space-x-1 pt-1">
                  <MapPin className="w-3 h-3" />
                  <span>{feat.distanceFromRouteKm} km from rail line</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
