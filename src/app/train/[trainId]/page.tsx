'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useParams } from 'next/navigation';
import { BarChart3, Compass, Map, Radio, Share2 } from 'lucide-react';
import { AnalyticsView } from '../../../components/AnalyticsView';
import { CompanionView } from '../../../components/CompanionView';
import { Header } from '../../../components/Header';
import { ShareModal } from '../../../components/ShareModal';
import { StationTimeline } from '../../../components/StationTimeline';
import { StatusHero } from '../../../components/StatusHero';
import { TrainSearch } from '../../../components/TrainSearch';
import { getCompanionFeaturesForRoute } from '../../../lib/companionService';
import { getRouteElevationProfile } from '../../../lib/elevationService';
import { getLiveJourneyState } from '../../../lib/liveStatusEngine';
import { LiveJourneyState, JourneyAnalyticsData, WeatherCardData } from '../../../lib/types';
import { fetchWeatherForLocation } from '../../../lib/weatherService';

const MapView = dynamic(() => import('../../../components/MapView'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[550px] w-full items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm font-semibold text-slate-400 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:h-[650px]">
      Loading map...
    </div>
  ),
});

export default function TrainJourneyPage() {
  const params = useParams();
  const trainId = (params?.trainId as string) || 'trn_12951';

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'map' | 'analytics' | 'companion'>('overview');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [dataSource, setDataSource] = useState<string>('RailGaadi engine');

  const [journey, setJourney] = useState<LiveJourneyState>(() => getLiveJourneyState(trainId));
  const [currentWeather, setCurrentWeather] = useState<WeatherCardData>({
    locationName: 'Vadodara Region',
    tempCelsius: 32,
    feelsLikeCelsius: 35,
    humidityPercent: 60,
    windSpeedKmh: 12,
    condition: 'Partly Cloudy',
    conditionCode: '02d',
    precipitationProbabilityPercent: 15,
    icon: 'Partly cloudy',
  });
  const [nextWeather] = useState<WeatherCardData>({
    locationName: 'Ratlam Junction',
    tempCelsius: 29,
    feelsLikeCelsius: 31,
    humidityPercent: 55,
    windSpeedKmh: 10,
    condition: 'Clear Sky',
    conditionCode: '01d',
    precipitationProbabilityPercent: 5,
    icon: 'Clear',
  });
  const [destWeather] = useState<WeatherCardData>({
    locationName: 'New Delhi',
    tempCelsius: 27,
    feelsLikeCelsius: 28,
    humidityPercent: 50,
    windSpeedKmh: 8,
    condition: 'Clear Sky',
    conditionCode: '01d',
    precipitationProbabilityPercent: 0,
    icon: 'Clear',
  });

  const loadLiveJourneyData = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch(`/api/live/${trainId}`);
      if (response.ok) {
        const json = await response.json();
        if (json?.data) {
          setJourney(json.data);
          setDataSource(json.source || 'RailGaadi engine');
        }
      }
    } catch (error) {
      console.warn('Live API error, using default state:', error);
      setJourney(getLiveJourneyState(trainId));
      setDataSource('RailGaadi engine');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadLiveJourneyData();
  }, [trainId]);

  useEffect(() => {
    if (journey.position.lat && journey.position.lng) {
      fetchWeatherForLocation(
        journey.position.lat,
        journey.position.lng,
        journey.currentStation?.name || 'Current location'
      )
        .then(setCurrentWeather)
        .catch(() => {});
    }
  }, [journey.position.lat, journey.position.lng, journey.currentStation?.name]);

  const analyticsData: JourneyAnalyticsData = {
    completionPercent: journey.completionPercent,
    currentDelayMinutes: journey.currentDelayMinutes,
    maxDelayMinutes: Math.max(24, journey.currentDelayMinutes),
    bestRecoveryMinutes: 6,
    distanceCoveredKm: journey.distanceCoveredKm,
    distanceRemainingKm: journey.distanceRemainingKm,
    averageSpeedKmh: journey.position.speedKmh || 94,
    highestElevationMeters: 480,
    delayTrend: journey.stops.map((stop) => ({
      stationCode: stop.station.code,
      stationName: stop.station.name,
      delayMinutes: stop.delayArrivalMinutes,
      scheduledTime: stop.scheduledArrival,
    })),
    elevationProfile: getRouteElevationProfile(journey.train.totalDistanceKm),
  };

  const companionFeatures = getCompanionFeaturesForRoute(trainId);

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Radio },
    { id: 'map', label: 'Map', icon: Map },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'companion', label: 'Corridor', icon: Compass },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header onOpenSearch={() => setIsSearchOpen(true)} />
      <TrainSearch isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <ShareModal
        isOpen={isShareOpen}
        onClose={() => setIsShareOpen(false)}
        trainName={journey.train.name}
        trainNumber={journey.train.number}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <span>Train status</span>
            <span>/</span>
            <span className="font-bold text-slate-900 dark:text-slate-100">{journey.train.number}</span>
            <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-700 dark:text-emerald-300">
              {dataSource}
            </span>
          </div>

          <button
            onClick={() => setIsShareOpen(true)}
            className="flex w-fit items-center space-x-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            <Share2 className="h-4 w-4 text-sky-600" />
            <span>Share</span>
          </button>
        </div>

        <StatusHero journey={journey} onRefresh={loadLiveJourneyData} isRefreshing={isRefreshing} />

        <div className="flex items-center space-x-1 overflow-x-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm dark:border-slate-800 dark:bg-slate-900/80">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex min-w-[110px] flex-1 items-center justify-center space-x-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'overview' && <StationTimeline stops={journey.stops} />}
        {activeTab === 'map' && <MapView journey={journey} />}
        {activeTab === 'analytics' && <AnalyticsView analytics={analyticsData} trainId={trainId} />}
        {activeTab === 'companion' && (
          <CompanionView
            currentWeather={currentWeather}
            nextStationWeather={nextWeather}
            destinationWeather={destWeather}
            companionFeatures={companionFeatures}
          />
        )}
      </main>
    </div>
  );
}
