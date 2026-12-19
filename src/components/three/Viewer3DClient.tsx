'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Camera, Eye, Moon, RotateCw, Scaling, Sofa, Sun, SunMedium } from 'lucide-react';
import type {
  HouseLightingMode,
  HouseViewMode,
  WalkthroughRoomPreset,
} from '@/components/three/LuxuryVilla3D';

const LuxuryVilla3D = dynamic(() => import('@/components/three/LuxuryVilla3D'), {
  ssr: false,
});

export function Viewer3DClient() {
  const [viewMode, setViewMode] = useState<HouseViewMode>('furnished');
  const [lightingMode, setLightingMode] = useState<HouseLightingMode>('day');
  const [cutaway, setCutaway] = useState(false);
  const [showSolar, setShowSolar] = useState(true);
  const [plotPreset, setPlotPreset] = useState<'5 Marla' | '10 Marla' | '1 Kanal'>('10 Marla');

  // Phase 6 Interactive Room Walkthrough & Fantac 3D Swap/Rotate/Scale Controls
  const [cameraPreset, setCameraPreset] = useState<WalkthroughRoomPreset>('exterior-hero');
  const [sofaVariant, setSofaVariant] = useState<'l-curve' | 'compact-curve' | 'theatre-3pc'>('l-curve');
  const [furnitureRotationDeg, setFurnitureRotationDeg] = useState<number>(0);
  const [furnitureScale, setFurnitureScale] = useState<number>(1.0);
  const [floorFinish, setFloorFinish] = useState<
    'travertine-marble' | 'porcelain-ivory' | 'warm-oak-wood' | 'charcoal-slate'
  >('travertine-marble');

  function handleCameraRoomJump(preset: WalkthroughRoomPreset) {
    setCameraPreset(preset);
    if (
      preset === 'living-lounge' ||
      preset === 'formal-dining' ||
      preset === 'master-bedroom'
    ) {
      setCutaway(true);
      setViewMode('furnished');
    } else if (preset === 'rooftop-solar') {
      setCutaway(false);
      setShowSolar(true);
      setViewMode('furnished');
    } else {
      setCutaway(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Bar: View, Lighting, Cutaway, Solar & Plot Scale */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-charcoal/10 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(['furnished', 'grey'] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`rounded-full px-4 py-2 text-xs font-semibold ${
                viewMode === m
                  ? 'bg-charcoal text-gold'
                  : 'bg-alabaster text-charcoal border border-charcoal/10'
              }`}
            >
              {m === 'furnished' ? 'Furnished Interior & Exterior' : 'Grey Structure Frame'}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setLightingMode(lightingMode === 'day' ? 'night' : 'day')}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-white px-4 py-2 text-xs font-semibold text-charcoal"
          >
            {lightingMode === 'day' ? (
              <>
                <Sun className="h-4 w-4 text-amber-500" />
                Daylight
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-indigo-500" />
                Night Lighting
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCutaway(!cutaway)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
              cutaway
                ? 'bg-gold text-charcoal'
                : 'border border-charcoal/15 bg-white text-charcoal'
            }`}
          >
            <Eye className="h-4 w-4" />
            {cutaway ? 'X-Ray Room Cutaway ON' : 'Inspect Interior Rooms'}
          </button>

          <button
            type="button"
            onClick={() => setShowSolar(!showSolar)}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold ${
              showSolar
                ? 'bg-emerald-700 text-white'
                : 'border border-charcoal/15 bg-white text-charcoal'
            }`}
          >
            <SunMedium className="h-4 w-4" />
            Rooftop Solar {showSolar ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {(['5 Marla', '10 Marla', '1 Kanal'] as const).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPlotPreset(p)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold ${
                plotPreset === p
                  ? 'bg-charcoal text-gold'
                  : 'bg-alabaster text-charcoal border border-charcoal/10'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Room-by-Room Camera Walkthrough Presets */}
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-charcoal/10 bg-white px-4 py-3">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-charcoal mr-1">
          <Camera className="h-4 w-4 text-gold-dark" />
          3D Room Walkthroughs:
        </span>
        {(
          [
            { id: 'exterior-hero', label: 'Full Exterior Villa' },
            { id: 'living-lounge', label: 'TV Lounge (Fantac Sofa)' },
            { id: 'formal-dining', label: '8-Seat Formal Dining' },
            { id: 'master-bedroom', label: 'First Floor Master Suite' },
            { id: 'rooftop-solar', label: 'Rooftop Solar Deck' },
          ] as const
        ).map((cam) => (
          <button
            key={cam.id}
            type="button"
            onClick={() => handleCameraRoomJump(cam.id)}
            className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
              cameraPreset === cam.id
                ? 'bg-gold text-charcoal font-bold'
                : 'bg-alabaster text-charcoal-muted hover:border-gold border border-charcoal/10'
            }`}
          >
            {cam.label}
          </button>
        ))}
      </div>

      <LuxuryVilla3D
        viewMode={viewMode}
        lightingMode={lightingMode}
        cutaway={cutaway}
        showSolar={showSolar}
        plotPreset={plotPreset}
        cameraPreset={cameraPreset}
        sofaVariant={sofaVariant}
        furnitureRotationDeg={furnitureRotationDeg}
        furnitureScale={furnitureScale}
        floorFinish={floorFinish}
        autoRotate={false}
        className="h-[540px] w-full border border-charcoal/15 shadow-luxury"
      />

      {/* Interactive 3D Fantac Furniture Swap, Rotate, Scale & Flooring Bar */}
      <div className="grid gap-4 md:grid-cols-4 rounded-2xl border border-charcoal/10 bg-white p-4 text-xs">
        <div>
          <label className="font-bold text-charcoal flex items-center gap-1.5 mb-1.5">
            <Sofa className="h-3.5 w-3.5 text-gold-dark" />
            Swap Fantac 3D Sofa SKU
          </label>
          <select
            value={sofaVariant}
            onChange={(e) =>
              setSofaVariant(
                e.target.value as 'l-curve' | 'compact-curve' | 'theatre-3pc'
              )
            }
            className="input-luxury !py-2 !text-xs"
          >
            <option value="l-curve">L-Shape Curve Sofa (PKR 875,000)</option>
            <option value="compact-curve">FF Living Curve Sofa (PKR 250,000)</option>
            <option value="theatre-3pc">Theatre Sofa 3pcs (PKR 900,000)</option>
          </select>
        </div>

        <div>
          <label className="font-bold text-charcoal flex items-center gap-1.5 mb-1.5">
            <RotateCw className="h-3.5 w-3.5 text-gold-dark" />
            Rotate Furniture: {furnitureRotationDeg}°
          </label>
          <input
            type="range"
            min={0}
            max={360}
            step={15}
            value={furnitureRotationDeg}
            onChange={(e) => setFurnitureRotationDeg(Number(e.target.value))}
            className="w-full accent-charcoal mt-2"
          />
        </div>

        <div>
          <label className="font-bold text-charcoal flex items-center gap-1.5 mb-1.5">
            <Scaling className="h-3.5 w-3.5 text-gold-dark" />
            Scale Furniture: {furnitureScale.toFixed(2)}×
          </label>
          <input
            type="range"
            min={0.85}
            max={1.2}
            step={0.05}
            value={furnitureScale}
            onChange={(e) => setFurnitureScale(Number(e.target.value))}
            className="w-full accent-charcoal mt-2"
          />
        </div>

        <div>
          <label className="font-bold text-charcoal block mb-1.5">
            3D Floor Slab Finish
          </label>
          <select
            value={floorFinish}
            onChange={(e) =>
              setFloorFinish(
                e.target.value as
                  | 'travertine-marble'
                  | 'porcelain-ivory'
                  | 'warm-oak-wood'
                  | 'charcoal-slate'
              )
            }
            className="input-luxury !py-2 !text-xs"
          >
            <option value="travertine-marble">Travertine Marble (Rs. 1,500/sqft)</option>
            <option value="porcelain-ivory">AAA Ivory Porcelain Tile</option>
            <option value="warm-oak-wood">Warm Oak Engineered Timber</option>
            <option value="charcoal-slate">Architectural Charcoal Slate</option>
          </select>
        </div>
      </div>
    </div>
  );
}
