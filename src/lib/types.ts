export type DelayStatus = 'early' | 'on_time' | 'slight_delay' | 'delayed' | 'major_delay' | 'cancelled' | 'terminated';

export interface Station {
  code: string;
  name: string;
  state?: string;
  lat: number;
  lng: number;
  elevationMeters: number;
}

export interface StopEvent {
  station: Station;
  scheduledArrival: string; // ISO string or time string HH:mm
  actualArrival?: string;
  scheduledDeparture: string;
  actualDeparture?: string;
  delayArrivalMinutes: number;
  delayDepartureMinutes: number;
  platform?: string;
  status: 'completed' | 'current' | 'upcoming' | 'skipped' | 'cancelled';
  distanceFromOriginKm: number;
  hasDeparted: boolean;
}

export interface TrainCatalogItem {
  id: string;
  number: string;
  name: string;
  type: 'Rajdhani' | 'Vande Bharat' | 'Shatabdi' | 'Superfast' | 'Express';
  origin: Station;
  destination: Station;
  operatingDays: string[];
  totalDistanceKm: number;
  scheduledDurationHours: number;
}

export interface LivePosition {
  lat: number;
  lng: number;
  heading: number;
  speedKmh: number;
  segmentProgress: number; // 0.0 to 1.0 between current station and next station
  source: 'provider_gps' | 'provider_segment' | 'interpolated' | 'station_event';
  confidence: 'high' | 'medium' | 'low';
}

export interface LiveJourneyState {
  journeyId: string;
  train: TrainCatalogItem;
  serviceDate: string; // YYYY-MM-DD
  state: 'not_started' | 'running' | 'at_station' | 'completed' | 'cancelled' | 'terminated';
  currentStation?: Station;
  betweenFromStation?: Station;
  betweenToStation?: Station;
  nextStation: {
    station: Station;
    eta: string;
    delayMinutes: number;
  };
  position: LivePosition;
  delayStatus: DelayStatus;
  currentDelayMinutes: number;
  completionPercent: number;
  distanceCoveredKm: number;
  distanceRemainingKm: number;
  destinationEta: string;
  providerUpdatedAt: string;
  serverUpdatedAt: string;
  isStale: boolean;
  stops: StopEvent[];
  routeCoordinates: [number, number][]; // [lng, lat] polyline
}

export interface DelayMetricPoint {
  stationCode: string;
  stationName: string;
  delayMinutes: number;
  scheduledTime: string;
}

export interface ElevationPoint {
  distanceKm: number;
  elevationMeters: number;
  stationName?: string;
  terrainType?: 'flat' | 'hilly' | 'ghat_section' | 'plateau';
}

export interface JourneyAnalyticsData {
  completionPercent: number;
  currentDelayMinutes: number;
  maxDelayMinutes: number;
  bestRecoveryMinutes: number;
  distanceCoveredKm: number;
  distanceRemainingKm: number;
  averageSpeedKmh: number;
  highestElevationMeters: number;
  delayTrend: DelayMetricPoint[];
  elevationProfile: ElevationPoint[];
}

export interface WeatherCardData {
  locationName: string;
  tempCelsius: number;
  feelsLikeCelsius: number;
  humidityPercent: number;
  windSpeedKmh: number;
  condition: string;
  conditionCode: string;
  precipitationProbabilityPercent: number;
  icon: string;
}

export interface CompanionFeature {
  id: string;
  name: string;
  category: 'river' | 'mountain' | 'bridge' | 'tunnel' | 'attraction' | 'city';
  distanceFromRouteKm: number;
  lat: number;
  lng: number;
  description: string;
}

export interface SearchResult {
  train: TrainCatalogItem;
  matchType: 'exactNumber' | 'prefixNumber' | 'exactName' | 'partialName';
  isFavourite?: boolean;
}
