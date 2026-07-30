import { LiveJourneyState, StopEvent, Station, DelayStatus } from './types';
import { TRAIN_CATALOG, POPULAR_STATIONS } from './trainCatalog';
import * as turf from '@turf/turf';

// Generate route stops and coordinates for known trains
export function generateRouteData(trainId: string): { stops: StopEvent[]; coordinates: [number, number][] } {
  let stationList: Station[] = [];
  let scheduledTimes: { arr: string; dep: string }[] = [];
  let distances: number[] = [];

  if (trainId === 'trn_12951') {
    // MMCT Rajdhani
    stationList = [
      POPULAR_STATIONS.MMCT,
      POPULAR_STATIONS.ST,
      POPULAR_STATIONS.BRC,
      POPULAR_STATIONS.RTM,
      POPULAR_STATIONS.KOTA,
      POPULAR_STATIONS.SWM,
      POPULAR_STATIONS.MTJ,
      POPULAR_STATIONS.NDLS,
    ];
    scheduledTimes = [
      { arr: '17:00', dep: '17:00' },
      { arr: '19:43', dep: '19:48' },
      { arr: '21:16', dep: '21:26' },
      { arr: '00:05', dep: '00:10' },
      { arr: '03:15', dep: '03:25' },
      { arr: '04:23', dep: '04:25' },
      { arr: '06:43', dep: '06:45' },
      { arr: '08:32', dep: '08:32' },
    ];
    distances = [0, 263, 392, 653, 920, 1028, 1243, 1384];
  } else if (trainId === 'trn_12301') {
    // Howrah Rajdhani
    stationList = [
      POPULAR_STATIONS.HWH,
      POPULAR_STATIONS.ASN,
      POPULAR_STATIONS.DHN,
      POPULAR_STATIONS.GAYA,
      POPULAR_STATIONS.DDU,
      POPULAR_STATIONS.PRYJ,
      POPULAR_STATIONS.CNB,
      POPULAR_STATIONS.NDLS,
    ];
    scheduledTimes = [
      { arr: '16:50', dep: '16:50' },
      { arr: '18:57', dep: '19:00' },
      { arr: '19:55', dep: '20:00' },
      { arr: '22:19', dep: '22:22' },
      { arr: '00:45', dep: '00:55' },
      { arr: '02:43', dep: '02:45' },
      { arr: '04:50', dep: '04:55' },
      { arr: '10:05', dep: '10:05' },
    ];
    distances = [0, 200, 259, 459, 664, 816, 1010, 1450];
  } else if (trainId === 'trn_22436') {
    // Vande Bharat
    stationList = [
      POPULAR_STATIONS.BSB,
      POPULAR_STATIONS.PRYJ,
      POPULAR_STATIONS.CNB,
      POPULAR_STATIONS.NDLS,
    ];
    scheduledTimes = [
      { arr: '15:00', dep: '15:00' },
      { arr: '16:35', dep: '16:37' },
      { arr: '18:30', dep: '18:32' },
      { arr: '23:00', dep: '23:00' },
    ];
    distances = [0, 124, 318, 759];
  } else {
    // Fallback Shatabdi/Kerala
    stationList = [
      POPULAR_STATIONS.NDLS,
      POPULAR_STATIONS.AGC,
      POPULAR_STATIONS.GWL,
      POPULAR_STATIONS.VGLJ,
      POPULAR_STATIONS.BPL,
    ];
    scheduledTimes = [
      { arr: '06:00', dep: '06:00' },
      { arr: '07:50', dep: '07:55' },
      { arr: '09:23', dep: '09:28' },
      { arr: '10:45', dep: '10:50' },
      { arr: '14:25', dep: '14:25' },
    ];
    distances = [0, 195, 313, 411, 708];
  }

  // Create intermediate route polyline points by generating curved sub-points between stations
  const coordinates: [number, number][] = [];
  for (let i = 0; i < stationList.length - 1; i++) {
    const from = stationList[i];
    const to = stationList[i + 1];
    coordinates.push([from.lng, from.lat]);

    // Add 4 interpolated points per segment for route smoothness
    for (let step = 1; step <= 4; step++) {
      const ratio = step / 5;
      const lng = from.lng + (to.lng - from.lng) * ratio + (Math.sin(ratio * Math.PI) * 0.05);
      const lat = from.lat + (to.lat - from.lat) * ratio;
      coordinates.push([lng, lat]);
    }
  }
  const lastStation = stationList[stationList.length - 1];
  coordinates.push([lastStation.lng, lastStation.lat]);

  // Construct stop events with simulated realistic delay
  const currentSimulatedProgressIndex = Math.min(2, stationList.length - 2); // Train actively running mid-route
  const baseDelay = 18; // 18 minutes delay

  const stops: StopEvent[] = stationList.map((st, idx) => {
    let status: StopEvent['status'] = 'upcoming';
    let hasDeparted = false;
    let delayArr = baseDelay;
    let delayDep = baseDelay;

    if (idx < currentSimulatedProgressIndex) {
      status = 'completed';
      hasDeparted = true;
    } else if (idx === currentSimulatedProgressIndex) {
      status = 'current';
      hasDeparted = false;
    }

    return {
      station: st,
      scheduledArrival: scheduledTimes[idx].arr,
      actualArrival: addMinutesToTime(scheduledTimes[idx].arr, delayArr),
      scheduledDeparture: scheduledTimes[idx].dep,
      actualDeparture: addMinutesToTime(scheduledTimes[idx].dep, delayDep),
      delayArrivalMinutes: delayArr,
      delayDepartureMinutes: delayDep,
      platform: `${(idx % 4) + 1}`,
      status,
      distanceFromOriginKm: distances[idx],
      hasDeparted,
    };
  });

  return { stops, coordinates };
}

function addMinutesToTime(timeStr: string, mins: number): string {
  const [h, m] = timeStr.split(':').map(Number);
  const total = h * 60 + m + mins;
  const newH = Math.floor((total / 60) % 24).toString().padStart(2, '0');
  const newM = Math.floor(total % 60).toString().padStart(2, '0');
  return `${newH}:${newM}`;
}

export function classifyDelay(delayMins: number): DelayStatus {
  if (delayMins < -2) return 'early';
  if (delayMins <= 5) return 'on_time';
  if (delayMins <= 15) return 'slight_delay';
  if (delayMins <= 60) return 'delayed';
  return 'major_delay';
}

export function getLiveJourneyState(trainId: string, serviceDate: string = '2026-07-30'): LiveJourneyState {
  const train = TRAIN_CATALOG.find((t) => t.id === trainId) || TRAIN_CATALOG[0];
  const { stops, coordinates } = generateRouteData(train.id);

  // Line string for Turf interpolation
  const line = turf.lineString(coordinates);
  const totalLength = turf.length(line, { units: 'kilometers' });

  // Assume 45% completion along route
  const segmentProgressFraction = 0.45;
  const coveredKm = totalLength * segmentProgressFraction;
  const remainingKm = totalLength - coveredKm;

  // Find exact coordinate along route using Turf
  const pointAlong = turf.along(line, coveredKm, { units: 'kilometers' });
  const [currentLng, currentLat] = pointAlong.geometry.coordinates;

  // Calculate heading direction
  const nextPointAlong = turf.along(line, Math.min(coveredKm + 1, totalLength), { units: 'kilometers' });
  const heading = turf.bearing(pointAlong, nextPointAlong);

  const currentDelay = 18;
  const currentStop = stops.find((s) => s.status === 'current') || stops[1];
  const nextStop = stops.find((s) => s.distanceFromOriginKm > currentStop.distanceFromOriginKm) || stops[stops.length - 1];

  // Use a stable fixed timestamp for SSR initial state to avoid hydration mismatch.
  // The live API call from the client will update this immediately after mount.
  const STATIC_SSR_TIMESTAMP = '2026-07-30T08:00:00.000Z';

  return {
    journeyId: `jrn_${train.number}_${serviceDate}`,
    train,
    serviceDate,
    state: 'running',
    currentStation: currentStop.station,
    betweenFromStation: currentStop.station,
    betweenToStation: nextStop.station,
    nextStation: {
      station: nextStop.station,
      eta: nextStop.actualArrival || '15:30',
      delayMinutes: currentDelay,
    },
    position: {
      lat: currentLat,
      lng: currentLng,
      heading: (heading + 360) % 360,
      speedKmh: 94,
      segmentProgress: segmentProgressFraction,
      source: 'interpolated',
      confidence: 'high',
    },
    delayStatus: classifyDelay(currentDelay),
    currentDelayMinutes: currentDelay,
    completionPercent: Math.round(segmentProgressFraction * 100 * 10) / 10,
    distanceCoveredKm: Math.round(coveredKm),
    distanceRemainingKm: Math.round(remainingKm),
    destinationEta: stops[stops.length - 1].actualArrival || '23:15',
    providerUpdatedAt: STATIC_SSR_TIMESTAMP,
    serverUpdatedAt: STATIC_SSR_TIMESTAMP,
    isStale: false,
    stops,
    routeCoordinates: coordinates,
  };
}
