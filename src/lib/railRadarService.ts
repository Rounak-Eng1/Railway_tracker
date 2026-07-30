import { LiveJourneyState, StopEvent, Station } from './types';
import { classifyDelay } from './liveStatusEngine';
import * as turf from '@turf/turf';

const RAILRADAR_BASE = 'https://api.railradar.in';

function toNumber(value: unknown): number | null {
  const parsed = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function readLatLng(source: any): { lat: number; lng: number } | null {
  const lat = toNumber(source?.lat ?? source?.latitude);
  const lng = toNumber(source?.lng ?? source?.lon ?? source?.long ?? source?.longitude);

  if (lat === null || lng === null || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    return null;
  }

  return { lat, lng };
}

/**
 * Fetch live train status from RailRadar API.
 * Confirmed working endpoint: GET /v1/trains/{number}/live
 * Auth: Authorization: Bearer {apiKey}
 */
export async function fetchLiveTrainFromRailRadar(
  trainNumber: string
): Promise<LiveJourneyState | null> {
  const apiKey =
    process.env.NEXT_PUBLIC_RAILRADAR_API_KEY || 'rg_2191a4c904df42ea94159c286bc40459';
  const cleanNumber = trainNumber.replace(/\D/g, '') || '12951';

  try {
    const url = `${RAILRADAR_BASE}/v1/trains/${cleanNumber}/live`;
    console.log(`[RailRadar] GET ${url}`);

    const res = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      next: { revalidate: 30 },
    });

    if (!res.ok) {
      console.warn(`[RailRadar] HTTP ${res.status}`);
      return null;
    }

    const json = await res.json();
    if (!json?.success || !json?.data) {
      console.warn('[RailRadar] Unexpected response shape');
      return null;
    }

    console.log(`[RailRadar] ✅ Live data received for train ${cleanNumber}`);
    return mapRailRadarResponse(json.data, cleanNumber);
  } catch (err) {
    console.error('[RailRadar] Fetch error:', err);
    return null;
  }
}

/**
 * Fetch full route schedule with real lat/lng for all stations.
 * GET /v1/trains/{number}  — returns 200+ stations with coordinates.
 */
export async function fetchTrainRoute(trainNumber: string): Promise<Station[]> {
  const apiKey =
    process.env.NEXT_PUBLIC_RAILRADAR_API_KEY || 'rg_2191a4c904df42ea94159c286bc40459';
  const cleanNumber = trainNumber.replace(/\D/g, '') || '12951';

  try {
    const url = `${RAILRADAR_BASE}/v1/trains/${cleanNumber}`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}` },
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    const json = await res.json();
    const stops: any[] = json?.data?.schedule || [];
    return stops
      .filter((s: any) => s.station?.lat && s.station?.lng)
      .map((s: any) => ({
        code: s.station.code,
        name: s.station.name,
        lat: s.station.lat,
        lng: s.station.lng,
        elevationMeters: 0,
      }));
  } catch {
    return [];
  }
}

// ─── Mapper ──────────────────────────────────────────────────────────────────

function mapRailRadarResponse(data: any, trainNumber: string): LiveJourneyState {
  const train = data.train || {};
  const route: any[] = data.route || [];

  // Build full station list from route
  const stops: StopEvent[] = route
    .filter((r: any) => r.isHalt || r.status !== 'upcoming' || route.indexOf(r) === 0)
    .map((r: any) => {
      const status: StopEvent['status'] =
        r.status === 'departed' || r.status === 'arrived'
          ? 'completed'
          : r.status === 'at-station'
          ? 'current'
          : 'upcoming';

      return {
        station: {
          code: r.stationCode,
          name: r.stationName,
          lat: toNumber(r.lat) ?? 20.0,
          lng: toNumber(r.lng) ?? 78.0,
          elevationMeters: 0,
        },
        scheduledArrival:
          r.scheduledArrival
            ? new Date(r.scheduledArrival).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : r.arrival || '--:--',
        actualArrival:
          r.actualArrival
            ? new Date(r.actualArrival).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : r.arrival || '--:--',
        scheduledDeparture:
          r.scheduledDeparture
            ? new Date(r.scheduledDeparture).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : r.departure || '--:--',
        actualDeparture:
          r.actualDeparture
            ? new Date(r.actualDeparture).toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
                hour12: false,
              })
            : r.departure || '--:--',
        delayArrivalMinutes: r.delayArrival ?? data.delayMinutes ?? 0,
        delayDepartureMinutes: r.delayDeparture ?? data.delayMinutes ?? 0,
        platform: r.platform || '—',
        status,
        distanceFromOriginKm: r.distance || 0,
        hasDeparted: r.status === 'departed',
      };
    });

  // Build route polyline from all route entries with lat/lng
  const allRoutePoints: any[] = data.route || [];
  let routeCoordinates: [number, number][] = allRoutePoints
    .map((r: any) => readLatLng(r))
    .filter(Boolean)
    .map((point: any) => [point.lng, point.lat]);

  // Fallback: interpolate between halt stations
  if (routeCoordinates.length < 4) {
    routeCoordinates = stops
      .filter((s) => s.station.lat && s.station.lng)
      .map((s) => [s.station.lng, s.station.lat]);
  }

  // Default route if no coordinates available (MMCT→NDLS corridor)
  if (routeCoordinates.length < 2) {
    routeCoordinates = [
      [72.8193, 18.9696],
      [73.1812, 22.3107],
      [75.8648, 25.2138],
      [77.2197, 28.643],
    ];
  }

  // Current position
  const currentLoc = readLatLng(data.currentLocation) || readLatLng(data.position) || readLatLng(data.location);
  const delay = data.delayMinutes ?? 0;
  const totalDistance = train.distance || 1380;
  const coveredStops = stops.filter((s) => s.status === 'completed').length;
  const completionPct = stops.length > 0 ? Math.round((coveredStops / stops.length) * 100) : 45;

  let posLat = 20.5937;
  let posLng = 78.9629;

  if (currentLoc) {
    posLat = currentLoc.lat;
    posLng = currentLoc.lng;
  } else if (routeCoordinates.length >= 2) {
    try {
      const line = turf.lineString(routeCoordinates);
      const totalLen = turf.length(line, { units: 'kilometers' });
      const along = turf.along(line, totalLen * (completionPct / 100), {
        units: 'kilometers',
      });
      [posLng, posLat] = along.geometry.coordinates;
    } catch {}
  }

  const originStation: Station = {
    code: train.source?.code || 'ORG',
    name: train.source?.name || 'Origin',
    lat: train.source?.lat || 18.96,
    lng: train.source?.lng || 72.81,
    elevationMeters: 0,
  };
  const destStation: Station = {
    code: train.destination?.code || 'DST',
    name: train.destination?.name || 'Destination',
    lat: train.destination?.lat || 28.64,
    lng: train.destination?.lng || 77.22,
    elevationMeters: 0,
  };

  const currentStop = stops.find((s) => s.status === 'current') || stops[coveredStops] || stops[0];
  const nextStop =
    stops.find((s) => s.status === 'upcoming') || stops[stops.length - 1];

  const now = new Date().toISOString();

  return {
    journeyId: `jrn_${trainNumber}_live_${data.startDate || 'today'}`,
    train: {
      id: `trn_${trainNumber}`,
      number: trainNumber,
      name: data.trainName || train.name || `Train ${trainNumber}`,
      type: (train.type as any) || 'Express',
      origin: originStation,
      destination: destStation,
      operatingDays: train.runDays || ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'],
      totalDistanceKm: totalDistance,
      scheduledDurationHours: (train.duration || 960) / 60,
    },
    serviceDate: data.startDate || new Date().toISOString().split('T')[0],
    state: data.status === 'not-started' ? 'not_started' : data.status === 'completed' ? 'completed' : 'running',
    currentStation: currentStop?.station || originStation,
    nextStation: {
      station: nextStop?.station || destStation,
      eta: nextStop?.actualArrival || '--:--',
      delayMinutes: delay,
    },
    position: {
      lat: posLat,
      lng: posLng,
      heading: 45,
      speedKmh: train.avgSpeed || 88,
      segmentProgress: completionPct / 100,
      source: data.trackingMode === 'real-time' ? 'provider_gps' : 'interpolated',
      confidence: data.isLive ? 'high' : 'medium',
    },
    delayStatus: classifyDelay(delay),
    currentDelayMinutes: delay,
    completionPercent: completionPct,
    distanceCoveredKm: Math.round(totalDistance * (completionPct / 100)),
    distanceRemainingKm: Math.round(totalDistance * (1 - completionPct / 100)),
    destinationEta: stops[stops.length - 1]?.actualArrival || '--:--',
    providerUpdatedAt: data.lastUpdatedAt || now,
    serverUpdatedAt: now,
    isStale: !data.isLive,
    stops,
    routeCoordinates,
  };
}
