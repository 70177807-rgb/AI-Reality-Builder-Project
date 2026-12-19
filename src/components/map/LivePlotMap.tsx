'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Compass,
  ExternalLink,
  Layers,
  LocateFixed,
  MapPin,
  Navigation,
  Search,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import {
  computeApproximatePlotCorners,
  getOrientationSunVentilationAdvice,
  haversineDistanceKm,
  VERIFIED_PAKISTANI_SOCIETIES,
  VERIFIED_PARTNER_PINS,
} from '@/lib/geospatial/lahore-places';

export interface LivePlotMapProps {
  latitude: number;
  longitude: number;
  widthFt: number;
  lengthFt: number;
  orientation: string;
  societyArea: string;
  onLocationChange: (next: {
    latitude: number;
    longitude: number;
    societyArea?: string;
    address?: string;
  }) => void;
}

export default function LivePlotMap({
  latitude,
  longitude,
  widthFt,
  lengthFt,
  orientation,
  societyArea,
  onLocationChange,
}: LivePlotMapProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const plotMarkerRef = useRef<L.Marker | null>(null);
  const plotPolygonRef = useRef<L.Polygon | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const hybridOverlayRef = useRef<L.TileLayer | null>(null);

  const [mapMode, setMapMode] = useState<'street' | 'satellite' | 'hybrid'>('hybrid');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<string | null>(null);

  const corners = useMemo(
    () =>
      computeApproximatePlotCorners(
        latitude,
        longitude,
        widthFt,
        lengthFt,
        orientation
      ),
    [latitude, longitude, widthFt, lengthFt, orientation]
  );

  const sunAdvice = useMemo(
    () => getOrientationSunVentilationAdvice(orientation),
    [orientation]
  );

  const partnerDistances = useMemo(() => {
    return VERIFIED_PARTNER_PINS.map((pin) => ({
      ...pin,
      distanceKm: haversineDistanceKm(latitude, longitude, pin.latitude, pin.longitude),
      directionsUrl: `https://www.google.com/maps/dir/?api=1&origin=${latitude},${longitude}&destination=${pin.latitude},${pin.longitude}`,
    }));
  }, [latitude, longitude]);

  // Initialize Leaflet Map Once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [latitude, longitude],
      zoom: 15,
      zoomControl: true,
    });

    mapInstanceRef.current = map;

    // Partner Markers (Fantac Furniture, LDA Lahore, Lead Architect)
    for (const p of VERIFIED_PARTNER_PINS) {
      const bg =
        p.type === 'furniture'
          ? '#C5A059'
          : p.type === 'lda'
          ? '#0F4C3A'
          : '#141518';
      const badge =
        p.type === 'furniture' ? 'FANTAC' : p.type === 'lda' ? 'LDA' : 'ARCH';

      const icon = L.divIcon({
        className: 'arb-partner-pin',
        html: `<div style="background:${bg};color:#fff;padding:3px 7px;border-radius:999px;font-size:9px;font-weight:700;border:1.5px solid #FAF9F5;box-shadow:0 4px 12px rgba(0,0,0,0.35);white-space:nowrap;">${badge}</div>`,
        iconSize: [54, 22],
        iconAnchor: [27, 11],
      });

      L.marker([p.latitude, p.longitude], { icon })
        .addTo(map)
        .bindPopup(
          `<div style="font-family:sans-serif;font-size:12px;line-height:1.4;">
            <strong>${p.name}</strong><br/>
            <span>${p.address}</span><br/>
            <a href="${p.externalUrl}" target="_blank" rel="noopener noreferrer" style="color:#0F766E;font-weight:600;">${p.contactLabel} ↗</a>
          </div>`
        );
    }

    // Draggable User Plot Marker
    const plotIcon = L.divIcon({
      className: 'arb-plot-pin',
      html: `<div style="width:28px;height:28px;border-radius:999px;background:#141518;border:3px solid #C5A059;box-shadow:0 6px 16px rgba(0,0,0,0.45);display:flex;align-items:center;justify-content:center;color:#C5A059;font-weight:800;font-size:11px;">★</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

    const marker = L.marker([latitude, longitude], {
      icon: plotIcon,
      draggable: true,
    }).addTo(map);

    marker.bindTooltip('Your Plot Pin (Drag to exact street position)', {
      direction: 'top',
      offset: [0, -12],
    });

    marker.on('dragend', () => {
      const pos = marker.getLatLng();
      onLocationChange({
        latitude: Number(pos.lat.toFixed(6)),
        longitude: Number(pos.lng.toFixed(6)),
      });
    });

    map.on('click', (e: L.LeafletMouseEvent) => {
      onLocationChange({
        latitude: Number(e.latlng.lat.toFixed(6)),
        longitude: Number(e.latlng.lng.toFixed(6)),
      });
    });

    plotMarkerRef.current = marker;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Switch Street / Satellite / Hybrid Tile Layers
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    if (hybridOverlayRef.current) {
      map.removeLayer(hybridOverlayRef.current);
      hybridOverlayRef.current = null;
    }

    if (mapMode === 'street') {
      tileLayerRef.current = L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }
      ).addTo(map);
    } else {
      tileLayerRef.current = L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: 'Imagery &copy; Esri World Imagery',
          maxZoom: 19,
        }
      ).addTo(map);

      if (mapMode === 'hybrid') {
        hybridOverlayRef.current = L.tileLayer(
          'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
          {
            opacity: 0.34,
            maxZoom: 19,
          }
        ).addTo(map);
      }
    }
  }, [mapMode]);

  // Sync Marker & 4-Corner Plot Boundary Polygon
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (plotMarkerRef.current) {
      plotMarkerRef.current.setLatLng([latitude, longitude]);
    }

    if (plotPolygonRef.current) {
      map.removeLayer(plotPolygonRef.current);
    }

    plotPolygonRef.current = L.polygon(corners, {
      color: '#C5A059',
      weight: 2.5,
      fillColor: '#DEC084',
      fillOpacity: 0.28,
      dashArray: '4 3',
    })
      .addTo(map)
      .bindTooltip(`${widthFt} ft × ${lengthFt} ft (${orientation}-facing)`);

    map.panTo([latitude, longitude], { animate: true });
  }, [latitude, longitude, corners, widthFt, lengthFt, orientation]);

  function handleUseMyGps() {
    if (!navigator.geolocation) {
      setGpsStatus('Browser GPS geolocation is not supported on this device.');
      return;
    }
    setGpsStatus('Detecting live GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        onLocationChange({ latitude: lat, longitude: lng });
        mapInstanceRef.current?.setView([lat, lng], 17);
        setGpsStatus(`GPS Locked: ${lat}, ${lng}`);
      },
      () => {
        setGpsStatus('GPS permission declined or unavailable — select society or drag pin manually.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function handleLivePlaceSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    // First check verified Lahore society presets for instant exact snap
    const q = searchQuery.toLowerCase();
    const localHit = VERIFIED_PAKISTANI_SOCIETIES.find((s) =>
      s.name.toLowerCase().includes(q)
    );
    if (localHit) {
      onLocationChange({
        latitude: localHit.latitude,
        longitude: localHit.longitude,
        societyArea: localHit.name,
        address: localHit.name,
      });
      mapInstanceRef.current?.setView([localHit.latitude, localHit.longitude], 15);
      return;
    }

    setSearching(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=pk&limit=1&q=${encodeURIComponent(
        searchQuery
      )}`;
      const res = await fetch(url);
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        const lat = Number(Number(list[0].lat).toFixed(6));
        const lng = Number(Number(list[0].lon).toFixed(6));
        onLocationChange({
          latitude: lat,
          longitude: lng,
          address: String(list[0].display_name).slice(0, 110),
        });
        mapInstanceRef.current?.setView([lat, lng], 16);
      } else {
        setGpsStatus('No exact street match found — try DHA Phase 6, Gulberg, Bahria Town, or drag pin.');
      }
    } catch {
      setGpsStatus('Geocoder offline — choose from verified Lahore societies below or drag pin.');
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Geolocation & Society Search Controls */}
      <div className="flex flex-col lg:flex-row gap-3">
        <div className="flex flex-1 gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleLivePlaceSearch(e);
                }
              }}
              placeholder="Search DHA Phase 6/7, Gulberg, Bahria Town, Wapda Town, Model Town..."
              className="input-luxury pl-10"
            />
          </div>
          <button
            type="button"
            onClick={handleLivePlaceSearch}
            disabled={searching}
            className="rounded-xl bg-charcoal px-4 py-2.5 text-xs font-semibold text-gold hover:bg-charcoal-soft shrink-0"
          >
            {searching ? 'Locating...' : 'Locate'}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleUseMyGps}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/50 bg-gold/15 px-3.5 py-2.5 text-xs font-semibold text-charcoal hover:bg-gold/25"
          >
            <LocateFixed className="h-4 w-4 text-gold-dark" />
            Use My Current Location
          </button>

          <div className="inline-flex rounded-xl border border-charcoal/15 bg-white p-1">
            {(['street', 'satellite', 'hybrid'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setMapMode(mode)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold capitalize ${
                  mapMode === mode
                    ? 'bg-charcoal text-gold'
                    : 'text-charcoal-slate hover:text-charcoal'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Lahore Society Chips */}
      <div className="flex flex-wrap gap-1.5">
        {VERIFIED_PAKISTANI_SOCIETIES.slice(0, 7).map((soc) => (
          <button
            key={soc.id}
            type="button"
            onClick={() => {
              onLocationChange({
                latitude: soc.latitude,
                longitude: soc.longitude,
                societyArea: soc.name,
                address: soc.name,
              });
              mapInstanceRef.current?.setView([soc.latitude, soc.longitude], 15);
            }}
            className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-all ${
              societyArea === soc.name
                ? 'bg-charcoal text-gold border border-gold/40'
                : 'bg-white text-charcoal-muted border border-charcoal/10 hover:border-gold'
            }`}
          >
            {soc.name.replace(', Lahore', '')}
          </button>
        ))}
      </div>

      {gpsStatus && (
        <p className="text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2">
          {gpsStatus}
        </p>
      )}

      {/* Interactive Map Canvas */}
      <div className="relative overflow-hidden rounded-3xl border border-charcoal/15 shadow-sm">
        <div ref={mapContainerRef} className="h-[390px] w-full z-0" />

        {/* Live Coordinate & Compass Badge */}
        <div className="mt-0 flex flex-wrap items-center justify-between gap-2 bg-charcoal px-4 py-2.5 text-[11px] text-white">
          <span className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-gold" />
            Live Coordinates: <strong>{latitude.toFixed(5)}° N, {longitude.toFixed(5)}° E</strong>
          </span>
          <span className="flex items-center gap-1.5 text-gold-light">
            <Layers className="h-3.5 w-3.5" />
            4-Corner Preliminary Footprint: {widthFt} ft × {lengthFt} ft ({orientation})
          </span>
        </div>
      </div>

      {/* Sun Path & Ventilation Orientation Advisory */}
      <div className="grid gap-3 md:grid-cols-2">
        <div className="rounded-2xl border border-charcoal/10 bg-alabaster p-4 text-xs space-y-1.5">
          <p className="font-bold text-charcoal flex items-center gap-1.5">
            <Sun className="h-4 w-4 text-amber-600" />
            Sun Path & Natural Ventilation ({orientation}-Facing)
          </p>
          <p className="text-charcoal-muted">{sunAdvice.sunExposure}</p>
          <p className="text-charcoal-slate">{sunAdvice.ventilationTip}</p>
        </div>

        {/* Live Partner Pin Distances (Fantac Furniture, LDA, Lead Architect) */}
        <div className="rounded-2xl border border-charcoal/10 bg-white p-4 text-xs space-y-2">
          <p className="font-bold text-charcoal flex items-center gap-1.5">
            <Compass className="h-4 w-4 text-gold-dark" />
            Live Distance to Verified Lahore Partners
          </p>
          {partnerDistances.slice(0, 3).map((pd) => (
            <div
              key={pd.id}
              className="flex items-center justify-between gap-2 border-t border-charcoal/5 pt-1.5"
            >
              <div className="min-w-0">
                <p className="truncate font-semibold text-charcoal">{pd.name}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="rounded-full bg-ivory px-2 py-0.5 font-bold text-charcoal">
                  ~{pd.distanceKm} km
                </span>
                <a
                  href={pd.directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-0.5 text-emerald-700 font-semibold hover:underline"
                >
                  <Navigation className="h-3 w-3" />
                  Route <ExternalLink className="h-2.5 w-2.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Mandatory Survey Disclaimer */}
      <div className="flex items-start gap-2 rounded-xl border border-amber-300/80 bg-amber-50/80 px-3.5 py-2.5 text-[11px] text-amber-950">
        <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
        <span>
          <strong>Geospatial Disclaimer:</strong> GPS pins and drawn boundaries are for preliminary planning only and do not replace an official site survey or society demarcation certificate.
        </span>
      </div>
    </div>
  );
}
