'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as MapLibreTypes from 'maplibre-gl';
import { AlertTriangle, Crosshair, Layers, MapPinned, Navigation, Train } from 'lucide-react';
import { LiveJourneyState } from '../lib/types';

interface MapViewProps {
  journey: LiveJourneyState;
}

type MapStyleId = 'streets' | 'satellite' | 'topo' | 'demo';

const INDIA_CENTER: [number, number] = [82.8, 22.5];
const INDIA_ZOOM = 4.8;

function toNumber(value: unknown): number | null {
  const numberValue = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

function normalizeLngLat(lng: unknown, lat: unknown): [number, number] | null {
  const normalizedLng = toNumber(lng);
  const normalizedLat = toNumber(lat);

  if (
    normalizedLng === null ||
    normalizedLat === null ||
    normalizedLng < -180 ||
    normalizedLng > 180 ||
    normalizedLat < -90 ||
    normalizedLat > 90
  ) {
    return null;
  }

  return [normalizedLng, normalizedLat];
}

function getJourneyCenter(journey: LiveJourneyState): [number, number] {
  const position = normalizeLngLat(journey.position.lng, journey.position.lat);
  if (position) return position;

  const currentStation = journey.currentStation
    ? normalizeLngLat(journey.currentStation.lng, journey.currentStation.lat)
    : null;
  if (currentStation) return currentStation;

  const routePoint = journey.routeCoordinates
    .map(([lng, lat]) => normalizeLngLat(lng, lat))
    .find(Boolean);

  return routePoint || INDIA_CENTER;
}

export const MapView: React.FC<MapViewProps> = ({ journey }) => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreTypes.Map | null>(null);
  const maplibreRef = useRef<any>(null);
  const trainMarkerRef = useRef<MapLibreTypes.Marker | null>(null);
  const stationMarkersRef = useRef<MapLibreTypes.Marker[]>([]);
  const initializedRef = useRef(false);
  const readyRef = useRef(false);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFollowing, setIsFollowing] = useState(true);
  const [mapStyle, setMapStyle] = useState<MapStyleId>('streets');

  const apiKey = process.env.NEXT_PUBLIC_MAPTILER_API_KEY;
  const trainPosition = useMemo(() => getJourneyCenter(journey), [journey]);

  const getStyleUrl = useCallback(
    (styleType: MapStyleId): string => {
      if (styleType === 'demo' || !apiKey) {
        return 'https://demotiles.maplibre.org/style.json';
      }

      const styles: Record<Exclude<MapStyleId, 'demo'>, string> = {
        streets: 'streets-v2',
        satellite: 'satellite',
        topo: 'topo-v2',
      };

      return `https://api.maptiler.com/maps/${styles[styleType]}/style.json?key=${apiKey}`;
    },
    [apiKey]
  );

  const clearStationMarkers = useCallback(() => {
    stationMarkersRef.current.forEach((marker) => marker.remove());
    stationMarkersRef.current = [];
  }, []);

  const ensureRouteLayer = useCallback((map: MapLibreTypes.Map, coordinates: [number, number][]) => {
    if (!map.isStyleLoaded()) return;

    const geojson: GeoJSON.Feature<GeoJSON.LineString> = {
      type: 'Feature',
      geometry: { type: 'LineString', coordinates },
      properties: {},
    };

    if (map.getSource('route-line')) {
      (map.getSource('route-line') as MapLibreTypes.GeoJSONSource).setData(geojson);
      return;
    }

    map.addSource('route-line', { type: 'geojson', data: geojson });
    map.addLayer({
      id: 'route-casing',
      type: 'line',
      source: 'route-line',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#0f172a', 'line-width': 8, 'line-opacity': 0.2 },
    });
    map.addLayer({
      id: 'route-primary',
      type: 'line',
      source: 'route-line',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#0369a1', 'line-width': 4 },
    });
  }, []);

  const renderMapFeatures = useCallback(
    (maplibregl: any) => {
      const map = mapRef.current;
      if (!map || !readyRef.current) return;

      const routeCoordinates = (journey.routeCoordinates || [])
        .map(([lng, lat]) => normalizeLngLat(lng, lat))
        .filter(Boolean) as [number, number][];

      if (routeCoordinates.length >= 2) {
        try {
          ensureRouteLayer(map, routeCoordinates);
        } catch (error) {
          console.warn('[MapView] Route layer render deferred:', error);
        }
      }

      clearStationMarkers();
      (journey.stops || []).forEach((stop) => {
        const stationPosition = normalizeLngLat(stop.station.lng, stop.station.lat);
        if (!stationPosition) return;

        const isCurrent = stop.status === 'current';
        const isCompleted = stop.status === 'completed';
        const markerElement = document.createElement('button');
        markerElement.type = 'button';
        markerElement.setAttribute('aria-label', `${stop.station.name} station`);
        markerElement.className = 'rail-map-station-marker';
        markerElement.dataset.status = isCurrent ? 'current' : isCompleted ? 'completed' : 'upcoming';

        const popup = new maplibregl.Popup({ offset: 14, closeButton: false, maxWidth: '240px' }).setHTML(`
          <div style="font-family: Inter, system-ui, -apple-system, sans-serif; padding: 8px; min-width: 190px;">
            <div style="font-weight: 700; font-size: 13px; color: #0f172a;">${stop.station.name}</div>
            <div style="font-size: 11px; color: #64748b; margin: 2px 0 8px; font-weight: 600;">${stop.station.code}</div>
            <div style="font-size: 11px; color: #475569;">Scheduled: <b>${stop.scheduledArrival}</b> | Platform: <b>${stop.platform || 'TBD'}</b></div>
            <div style="font-size: 11px; color: ${stop.delayArrivalMinutes > 0 ? '#b45309' : '#15803d'}; font-weight: 700; margin-top: 4px;">
              ${stop.delayArrivalMinutes > 0 ? `Delayed ${stop.delayArrivalMinutes} min` : 'On time'}
            </div>
          </div>
        `);

        const marker = new maplibregl.Marker({ element: markerElement })
          .setLngLat(stationPosition)
          .setPopup(popup)
          .addTo(map);

        stationMarkersRef.current.push(marker);
      });

      const markerPosition = normalizeLngLat(journey.position.lng, journey.position.lat) || trainPosition;
      if (markerPosition) {
        if (!trainMarkerRef.current) {
          const trainElement = document.createElement('button');
          trainElement.type = 'button';
          trainElement.setAttribute('aria-label', 'Current train position');
          trainElement.className = 'rail-map-train-marker';
          trainElement.innerHTML = '<span class="rail-map-train-icon">T</span>';

          trainMarkerRef.current = new maplibregl.Marker({ element: trainElement, anchor: 'center' })
            .setLngLat(markerPosition)
            .addTo(map);
        } else {
          trainMarkerRef.current.setLngLat(markerPosition);
        }
      }
    },
    [clearStationMarkers, ensureRouteLayer, journey, trainPosition]
  );

  const handleMapReady = useCallback(
    (maplibregl: any) => {
      readyRef.current = true;
      setIsLoading(false);
      renderMapFeatures(maplibregl);

      const map = mapRef.current;
      if (map && isFollowing) {
        map.easeTo({
          center: trainPosition,
          zoom: Math.max(map.getZoom(), 8),
          pitch: 20,
          duration: 900,
        });
      }
    },
    [isFollowing, renderMapFeatures, trainPosition]
  );

  const initMap = useCallback(async () => {
    if (!mapContainerRef.current || initializedRef.current) return;

    initializedRef.current = true;
    setIsLoading(true);
    setErrorMsg(null);

    try {
      const maplibreglModule = await import('maplibre-gl');
      await import('maplibre-gl/dist/maplibre-gl.css');
      const maplibregl = ((maplibreglModule as any).default ?? maplibreglModule) as any;
      maplibreRef.current = maplibregl;

      const map = new maplibregl.Map({
        container: mapContainerRef.current,
        style: getStyleUrl(mapStyle),
        center: trainPosition,
        zoom: trainPosition === INDIA_CENTER ? INDIA_ZOOM : 7.8,
        pitch: 20,
        bearing: 0,
        attributionControl: false,
        canvasContextAttributes: {
          antialias: true,
          failIfMajorPerformanceCaveat: false,
        },
      });

      mapRef.current = map;
      map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right');
      map.addControl(new maplibregl.NavigationControl({ showCompass: true, showZoom: true }), 'bottom-left');

      map.on('load', () => handleMapReady(maplibregl));
      map.on('style.load', () => handleMapReady(maplibregl));
      map.on('styledata', () => {
        if (readyRef.current) {
          renderMapFeatures(maplibregl);
        }
      });
      map.on('idle', () => setIsLoading(false));
      map.on('dragstart', () => setIsFollowing(false));
      map.on('error', (event: any) => {
        const message = String(event?.error?.message || event?.error || '');
        const isStyleOrTileError = /style|tile|401|403|unauthorized|invalid|failed to load/i.test(message);

        if (isStyleOrTileError && mapStyle !== 'demo' && mapRef.current) {
          setMapStyle('demo');
          mapRef.current.setStyle('https://demotiles.maplibre.org/style.json');
          return;
        }

        if (/webgl context lost|webglcontextlost/i.test(message)) {
          setErrorMsg('The map renderer lost its WebGL context. Retry will rebuild the map.');
        }
      });

      setTimeout(() => {
        if (mapRef.current === map) {
          handleMapReady(maplibregl);
        }
      }, 1800);
    } catch (error: any) {
      setErrorMsg(`Failed to initialize map: ${error?.message || 'Unknown error'}`);
      setIsLoading(false);
      initializedRef.current = false;
    }
  }, [getStyleUrl, handleMapReady, mapStyle, renderMapFeatures, trainPosition]);

  useEffect(() => {
    initMap();

    const container = mapContainerRef.current;
    const resizeObserver = container
      ? new ResizeObserver(() => mapRef.current?.resize())
      : null;

    if (container && resizeObserver) {
      resizeObserver.observe(container);
    }

    return () => {
      resizeObserver?.disconnect();
      clearStationMarkers();
      trainMarkerRef.current?.remove();
      trainMarkerRef.current = null;
      mapRef.current?.remove();
      mapRef.current = null;
      readyRef.current = false;
      initializedRef.current = false;
    };
  }, [clearStationMarkers, initMap]);

  useEffect(() => {
    if (!maplibreRef.current || !mapRef.current || !readyRef.current) return;
    renderMapFeatures(maplibreRef.current);

    if (isFollowing) {
      mapRef.current.easeTo({
        center: trainPosition,
        zoom: Math.max(mapRef.current.getZoom(), 8),
        duration: 800,
      });
    }
  }, [isFollowing, renderMapFeatures, trainPosition]);

  const handleStyleSwitch = useCallback(
    (styleType: MapStyleId) => {
      setMapStyle(styleType);
      const map = mapRef.current;
      if (!map) return;

      readyRef.current = false;
      map.setStyle(getStyleUrl(styleType));
      map.once('style.load', () => {
        readyRef.current = true;
        if (maplibreRef.current) renderMapFeatures(maplibreRef.current);
      });
    },
    [getStyleUrl, renderMapFeatures]
  );

  const handleRecenter = useCallback(() => {
    setIsFollowing(true);
    mapRef.current?.flyTo({
      center: trainPosition,
      zoom: 9,
      pitch: 24,
      duration: 1000,
    });
  }, [trainPosition]);

  const handleFitIndia = useCallback(() => {
    setIsFollowing(false);
    mapRef.current?.flyTo({ center: INDIA_CENTER, zoom: INDIA_ZOOM, pitch: 0, duration: 1000 });
  }, []);

  const handleRetry = useCallback(() => {
    clearStationMarkers();
    trainMarkerRef.current?.remove();
    trainMarkerRef.current = null;
    mapRef.current?.remove();
    mapRef.current = null;
    readyRef.current = false;
    initializedRef.current = false;
    setErrorMsg(null);
    setIsLoading(true);
    window.setTimeout(() => initMap(), 100);
  }, [clearStationMarkers, initMap]);

  return (
    <div className="relative h-[560px] min-h-[480px] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm dark:border-slate-800 dark:bg-slate-950 sm:h-[660px]">
      <style>{`
        .rail-map-train-marker {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          border: 2px solid #ffffff;
          background: #0f172a;
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 0 0 5px rgba(14, 165, 233, 0.24), 0 14px 32px rgba(15, 23, 42, 0.32);
          cursor: pointer;
        }

        .rail-map-train-icon {
          width: 24px;
          height: 24px;
          border-radius: 6px;
          background: #0284c7;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 13px;
          font-weight: 800;
          line-height: 1;
        }

        .rail-map-station-marker {
          width: 12px;
          height: 12px;
          border: 2px solid #ffffff;
          border-radius: 999px;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.24);
          cursor: pointer;
          transition: transform 160ms ease;
        }

        .rail-map-station-marker:hover {
          transform: scale(1.35);
        }

        .rail-map-station-marker[data-status='completed'] {
          background: #059669;
        }

        .rail-map-station-marker[data-status='current'] {
          width: 16px;
          height: 16px;
          background: #0284c7;
          box-shadow: 0 0 0 4px rgba(2, 132, 199, 0.22), 0 4px 12px rgba(15, 23, 42, 0.28);
        }

        .rail-map-station-marker[data-status='upcoming'] {
          background: #64748b;
        }
      `}</style>

      <div ref={mapContainerRef} className="h-full w-full" />

      {isLoading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-slate-950/80 text-white backdrop-blur-sm">
          <div className="h-10 w-10 rounded-full border-2 border-slate-600 border-t-sky-400 animate-spin" />
          <div className="text-center">
            <p className="text-sm font-semibold">Loading route map</p>
            <p className="text-xs text-slate-400">Preparing MapTiler tiles and train position</p>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-slate-950/95 p-6 text-center">
          <AlertTriangle className="h-10 w-10 text-amber-400" />
          <div>
            <h4 className="text-base font-semibold text-white">Map unavailable</h4>
            <p className="mt-1 max-w-md text-xs text-slate-300">{errorMsg}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={handleRetry} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
              Retry
            </button>
            <button onClick={() => handleStyleSwitch('demo')} className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700">
              Use fallback map
            </button>
          </div>
        </div>
      )}

      {!errorMsg && !isLoading && (
        <>
          <div className="absolute left-4 top-4 z-10 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="truncate font-semibold text-slate-800 dark:text-slate-100">{journey.train.name}</span>
            <span className="font-mono text-slate-500">{journey.train.number}</span>
          </div>

          <div className="absolute right-4 top-4 z-10 flex flex-col items-end gap-2">
            <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white/95 p-1 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95">
              {[
                { id: 'streets', label: 'Streets' },
                { id: 'satellite', label: 'Satellite' },
                { id: 'topo', label: 'Terrain' },
                { id: 'demo', label: 'Fallback' },
              ].map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleStyleSwitch(item.id as MapStyleId)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    mapStyle === item.id
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleFitIndia}
                title="Show India overview"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-700 shadow-sm backdrop-blur hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-200"
              >
                <MapPinned className="h-4 w-4" />
              </button>
              <button
                onClick={handleRecenter}
                title="Follow train"
                className={`flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold shadow-sm backdrop-blur ${
                  isFollowing
                    ? 'border-sky-600 bg-sky-600 text-white'
                    : 'border-slate-200 bg-white/95 text-slate-700 dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-200'
                }`}
              >
                <Crosshair className="h-4 w-4" />
                <span className="hidden sm:inline">{isFollowing ? 'Following' : 'Follow'}</span>
              </button>
            </div>
          </div>

          <div className="absolute bottom-14 left-4 z-10 rounded-xl border border-slate-200 bg-white/95 p-3 text-xs font-medium text-slate-700 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-300">
            <div className="mb-2 flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100">
              <Layers className="h-4 w-4" />
              Route status
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />Completed</div>
              <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-sky-600" />Current stop</div>
              <div className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-slate-500" />Upcoming</div>
            </div>
          </div>

          <div className="absolute bottom-14 right-4 z-10 flex flex-wrap items-center justify-end gap-2 rounded-xl border border-slate-200 bg-white/95 p-3 text-xs font-semibold text-slate-700 shadow-sm backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 dark:text-slate-300">
            <div className="flex items-center gap-1.5 text-sky-700 dark:text-sky-300">
              <Navigation className="h-4 w-4" />
              <span>{journey.position.speedKmh} km/h</span>
            </div>
            <span className="text-slate-300">|</span>
            <div className="flex items-center gap-1.5">
              <Train className="h-4 w-4 text-slate-500" />
              <span>{trainPosition[1].toFixed(4)}N, {trainPosition[0].toFixed(4)}E</span>
            </div>
            <span className="text-slate-300">|</span>
            <span className={journey.currentDelayMinutes > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}>
              {journey.currentDelayMinutes > 0 ? `${journey.currentDelayMinutes} min late` : 'On time'}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default MapView;
