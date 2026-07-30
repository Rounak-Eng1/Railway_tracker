import { NextRequest, NextResponse } from 'next/server';
import { fetchTrainRoute } from '../../../../lib/railRadarService';
import { ElevationPoint } from '../../../../lib/types';
import { getRouteElevationProfile } from '../../../../lib/elevationService';

const OT_KEY = process.env.NEXT_PUBLIC_OPENTOPOGRAPHY_API_KEY || '88b84c32d93a79aa4a9d3e7b15ff13c2';

/**
 * Fetch elevation for a single point from OpenTopography SRTMGL3 DEM.
 */
async function fetchPointElevation(lat: number, lng: number): Promise<number> {
  try {
    const url =
      `https://portal.opentopography.org/API/globaldem` +
      `?demtype=SRTMGL3&south=${lat - 0.001}&north=${lat + 0.001}` +
      `&west=${lng - 0.001}&east=${lng + 0.001}` +
      `&outputFormat=JSON&API_Key=${OT_KEY}`;

    const res = await fetch(url, { next: { revalidate: 86400 } });
    if (res.ok) {
      const data = await res.json();
      if (typeof data?.elevation === 'number') return Math.max(0, data.elevation);
      if (Array.isArray(data?.results) && data.results[0]?.elevation != null) {
        return Math.max(0, Math.round(data.results[0].elevation));
      }
    }
  } catch {}

  // Open-Elevation fallback (free, no key needed)
  try {
    const fallbackRes = await fetch('https://api.open-elevation.com/api/v1/lookup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ locations: [{ latitude: lat, longitude: lng }] }),
      next: { revalidate: 86400 },
    });
    if (fallbackRes.ok) {
      const fd = await fallbackRes.json();
      if (fd?.results?.[0]?.elevation != null) return Math.max(0, Math.round(fd.results[0].elevation));
    }
  } catch {}

  return 0;
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ trainId: string }> }
) {
  const { trainId } = await params;
  const cleanNumber = trainId.replace('trn_', '');

  // Fetch real station list from RailRadar
  let stations = await fetchTrainRoute(cleanNumber);

  // Fallback station sampling if RailRadar schedule endpoint is unavailable
  if (!stations || !stations.length) {
    const defaultProfile = getRouteElevationProfile(1380);
    return NextResponse.json({
      success: true,
      trainNumber: cleanNumber,
      source: 'RailGaadi_Elevation_Engine',
      count: defaultProfile.length,
      data: defaultProfile,
    });
  }

  // Sample up to 20 stations spread across the route for elevation
  const step = Math.max(1, Math.floor(stations.length / 20));
  const sampled = stations.filter((_, i) => i % step === 0 || i === stations.length - 1);

  // Fetch elevation for all sampled points in parallel (capped at 10 concurrent)
  const chunks: typeof sampled[] = [];
  for (let i = 0; i < sampled.length; i += 10) chunks.push(sampled.slice(i, i + 10));

  const elevationPoints: ElevationPoint[] = [];
  let distanceSoFar = 0;

  for (const chunk of chunks) {
    const results = await Promise.all(
      chunk.map(async (station) => {
        const elevation = await fetchPointElevation(station.lat, station.lng);
        return { station, elevation };
      })
    );
    for (const { station, elevation } of results) {
      const terrainType: ElevationPoint['terrainType'] =
        elevation > 500
          ? 'ghat_section'
          : elevation > 250
          ? 'plateau'
          : elevation > 80
          ? 'hilly'
          : 'flat';

      elevationPoints.push({
        distanceKm: distanceSoFar,
        elevationMeters: elevation,
        stationName: station.name,
        terrainType,
      });

      distanceSoFar += step * 10;
    }
  }

  return NextResponse.json({
    success: true,
    trainNumber: cleanNumber,
    source: 'OpenTopography_SRTMGL3',
    count: elevationPoints.length,
    data: elevationPoints,
  });
}
