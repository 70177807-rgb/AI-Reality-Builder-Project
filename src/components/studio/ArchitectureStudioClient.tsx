'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  Box,
  Building2,
  CheckCircle2,
  Compass,
  ExternalLink,
  Layers,
  MessageCircle,
  RefreshCw,
  Settings2,
  Sun,
  Wind,
} from 'lucide-react';
import {
  generateThreeArchitecturalConcepts,
  type ValidatedFloorPlanConcept,
} from '@/lib/ai/pure-engines';
import { buildWhatsAppLink, formatPKRCompact } from '@/lib/utils';

const LuxuryVilla3D = dynamic(() => import('@/components/three/LuxuryVilla3D'), {
  ssr: false,
});

const STYLES = [
  'Modern',
  'Contemporary',
  'Minimalist',
  'Traditional Pakistani',
  'Mediterranean',
  'Spanish',
  'Luxury',
  'Custom',
] as const;

export function ArchitectureStudioClient({
  userProjects,
  architects,
  initialSelectedProjectId,
}: {
  userProjects: Array<Record<string, unknown>>;
  architects: Array<Record<string, unknown>>;
  initialSelectedProjectId?: string;
}) {
  const defaultProj =
    userProjects.find((p) => String(p.id) === initialSelectedProjectId) ||
    userProjects[0];

  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    defaultProj ? String(defaultProj.id) : ''
  );
  const [style, setStyle] = useState<string>(
    defaultProj ? String(defaultProj.architectural_style || 'Modern') : 'Modern'
  );
  const [widthFt, setWidthFt] = useState<number>(
    defaultProj?.width_ft ? Number(defaultProj.width_ft) : 35
  );
  const [lengthFt, setLengthFt] = useState<number>(
    defaultProj?.length_ft ? Number(defaultProj.length_ft) : 65
  );
  const [bedrooms, setBedrooms] = useState<number>(
    defaultProj?.bedrooms ? Number(defaultProj.bedrooms) : 4
  );
  const [includeBasement, setIncludeBasement] = useState<boolean>(false);

  const [activeConceptIdx, setActiveConceptIdx] = useState<number>(0);
  const [activeFloorIdx, setActiveFloorIdx] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'2d' | 'elevations' | '3d'>('2d');
  const [savingToDb, setSavingToDb] = useState(false);
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const concepts: ValidatedFloorPlanConcept[] = useMemo(
    () =>
      generateThreeArchitecturalConcepts({
        widthFt,
        lengthFt,
        bedrooms,
        style,
        includeBasement,
      }),
    [widthFt, lengthFt, bedrooms, style, includeBasement]
  );

  const currentConcept = concepts[activeConceptIdx] || concepts[0];
  const currentFloor =
    currentConcept.floors[activeFloorIdx] || currentConcept.floors[0];

  function handleProjectSwitch(projId: string) {
    setSelectedProjectId(projId);
    const p = userProjects.find((item) => String(item.id) === projId);
    if (p) {
      setWidthFt(Number(p.width_ft || 35));
      setLengthFt(Number(p.length_ft || 65));
      setBedrooms(Number(p.bedrooms || 4));
      setStyle(String(p.architectural_style || 'Modern'));
      setActiveFloorIdx(0);
    }
  }

  async function handlePersistConceptsToDb(nextStyle?: string) {
    const chosenStyle = nextStyle || style;
    if (nextStyle) setStyle(nextStyle);
    if (!selectedProjectId) {
      setSavedBanner(
        `Generated 3 consistent ${chosenStyle} concepts (${currentConcept.totalCoveredSqft.toLocaleString()} sq.ft. covered). Sign in / select a saved project to persist to SQL.`
      );
      return;
    }
    setSavingToDb(true);
    setSavedBanner(null);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'regenerate_architecture',
          style: chosenStyle,
        }),
      });
      if (res.ok) {
        setSavedBanner(
          `Saved all 3 ${chosenStyle} floor plan concepts & elevations to SQL database for this project.`
        );
      }
    } finally {
      setSavingToDb(false);
    }
  }

  const activeProjectRecord = userProjects.find(
    (p) => String(p.id) === selectedProjectId
  );
  const primaryArchitect = architects[0];
  const secondaryArchitects = architects.slice(1);

  const architectWaMessage = `Assalam-o-Alaikum, I am sharing my AI Reality Builder architectural design brief:
• Plot: ${widthFt} ft × ${lengthFt} ft (${
    activeProjectRecord?.plot_size_label || '10 Marla'
  }) in ${activeProjectRecord?.society_area || 'Lahore'}
• Selected Concept: ${currentConcept.conceptName}
• Covered Area: ${currentConcept.totalCoveredSqft.toLocaleString()} sq.ft. (${bedrooms} Bedrooms${
    includeBasement ? ' + Basement' : ''
  })
• Target Budget: ${
    activeProjectRecord?.total_budget_pkr
      ? formatPKRCompact(Number(activeProjectRecord.total_budget_pkr))
      : 'PKR Live Estimate'
  }
Kindly advise on certified architectural submission drawings and consultation.`;

  const primaryArchitectWaUrl =
    buildWhatsAppLink(
      (primaryArchitect?.whatsapp_number as string) || '923054507020',
      architectWaMessage
    ) || 'https://wa.me/923054507020';

  // SVG scale transformation (1 ft = 8 px inside viewBox)
  const scale = 8;
  const pad = 36;
  const svgW = widthFt * scale + pad * 2;
  const svgH = lengthFt * scale + pad * 2;

  const zoneFill: Record<string, string> = {
    public: '#EFE9DB',
    family: '#FAF7F0',
    private: '#E8ECEF',
    service: '#F3E8E2',
    outdoor: '#E3EFE4',
  };

  return (
    <div className="space-y-6">
      {/* Top Project & 8-Style Selector Bar */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {userProjects.length > 0 ? (
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                  Active Saved SQL Project
                </label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => handleProjectSwitch(e.target.value)}
                  className="input-luxury mt-1 min-w-[250px] font-semibold"
                >
                  {userProjects.map((p) => (
                    <option key={String(p.id)} value={String(p.id)}>
                      {String(p.title)} ({String(p.plot_size_label)} • {String(p.society_area || p.city)})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="text-xs text-charcoal-slate">
                Previewing Parametric Studio •{' '}
                <Link href="/projects/new" className="font-bold text-gold-dark underline">
                  Create a Project in Wizard
                </Link>{' '}
                to persist custom coordinates.
              </div>
            )}

            <div className="flex items-end gap-2">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                  Width (ft)
                </label>
                <input
                  type="number"
                  min={18}
                  max={120}
                  value={widthFt}
                  onChange={(e) => setWidthFt(Number(e.target.value))}
                  className="input-luxury mt-1 !w-20 font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                  Depth (ft)
                </label>
                <input
                  type="number"
                  min={25}
                  max={160}
                  value={lengthFt}
                  onChange={(e) => setLengthFt(Number(e.target.value))}
                  className="input-luxury mt-1 !w-20 font-bold"
                />
              </div>
              <label className="flex items-center gap-1.5 rounded-xl border border-charcoal/15 bg-alabaster px-3 py-3 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeBasement}
                  onChange={(e) => {
                    setIncludeBasement(e.target.checked);
                    setActiveFloorIdx(0);
                  }}
                  className="accent-charcoal"
                />
                + Basement
              </label>
            </div>
          </div>

          <button
            type="button"
            disabled={savingToDb}
            onClick={() => handlePersistConceptsToDb()}
            className="btn-luxury-primary !py-2.5 !px-5 !text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 text-gold ${savingToDb ? 'animate-spin' : ''}`} />
            {savingToDb ? 'Saving 3 Concepts...' : 'Regenerate & Save 3 AI Concepts'}
          </button>
        </div>

        {/* 8 Architectural Styles */}
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-charcoal-slate block mb-2">
            Architectural Design Language (Consistent Room Dimensions Across Views)
          </span>
          <div className="flex flex-wrap gap-1.5">
            {STYLES.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => handlePersistConceptsToDb(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  style === st
                    ? 'bg-charcoal text-gold border border-gold/40'
                    : 'bg-alabaster text-charcoal border border-charcoal/10 hover:border-gold'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {savedBanner && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {savedBanner}
          </div>
        )}
      </div>

      {/* 3 Alternative Concept Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {concepts.map((concept, idx) => {
          const active = idx === activeConceptIdx;
          return (
            <button
              key={concept.conceptIndex}
              type="button"
              onClick={() => setActiveConceptIdx(idx)}
              className={`rounded-2xl border p-4 text-left transition-all ${
                active
                  ? 'border-gold bg-charcoal text-white shadow-luxury'
                  : 'border-charcoal/10 bg-white text-charcoal hover:border-gold'
              }`}
            >
              <div className="flex items-center justify-between text-[11px]">
                <span
                  className={`rounded-full px-2.5 py-0.5 font-bold ${
                    active ? 'bg-gold text-charcoal' : 'bg-ivory text-charcoal'
                  }`}
                >
                  Alternative {concept.conceptIndex} of 3
                </span>
                <span className={active ? 'text-gold-light' : 'text-charcoal-slate'}>
                  {concept.totalCoveredSqft.toLocaleString()} sq.ft.
                </span>
              </div>
              <p className="mt-2.5 font-serif text-base font-bold leading-snug">
                {concept.conceptName}
              </p>
              <p
                className={`mt-1 text-[11px] leading-relaxed ${
                  active ? 'text-white/75' : 'text-charcoal-slate'
                }`}
              >
                {concept.designPhilosophy}
              </p>
            </button>
          );
        })}
      </div>

      {/* Main Architectural Viewport + Direct Lead Architect Desk */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <div className="lg:col-span-8 rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal/10 pb-4">
            <div className="flex items-center gap-1.5">
              {[
                { id: '2d' as const, label: '2D CAD Floor Plans', icon: Layers },
                { id: 'elevations' as const, label: 'Front & Side Elevations', icon: Building2 },
                { id: '3d' as const, label: '3D Massing Preview', icon: Box },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold ${
                    activeTab === tab.id
                      ? 'bg-charcoal text-gold'
                      : 'bg-alabaster text-charcoal hover:border-gold'
                  }`}
                >
                  <tab.icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === '2d' && (
              <div className="flex items-center gap-1.5">
                {currentConcept.floors.map((fl, fIdx) => (
                  <button
                    key={fl.level}
                    type="button"
                    onClick={() => setActiveFloorIdx(fIdx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                      activeFloorIdx === fIdx
                        ? 'bg-gold text-charcoal'
                        : 'bg-alabaster text-charcoal-slate'
                    }`}
                  >
                    {fl.level} ({fl.coveredSqft} sq.ft.)
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* TAB 1: SCALED 2D ARCHITECTURAL SVG FLOOR PLAN */}
          {activeTab === '2d' && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-charcoal/15 bg-[#FBF9F4] p-4 flex justify-center">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="max-h-[540px] w-auto select-none"
                  role="img"
                  aria-label={`2D Architectural Blueprint - ${currentFloor.level}`}
                >
                  {/* Blueprint Grid */}
                  <defs>
                    <pattern id="cadGrid" width="16" height="16" patternUnits="userSpaceOnUse">
                      <path
                        d="M 16 0 L 0 0 0 16"
                        fill="none"
                        stroke="rgba(20,21,24,0.06)"
                        strokeWidth="0.7"
                      />
                    </pattern>
                  </defs>
                  <rect x="0" y="0" width={svgW} height={svgH} fill="url(#cadGrid)" />

                  {/* Outer Plot Boundary */}
                  <rect
                    x={pad}
                    y={pad}
                    width={widthFt * scale}
                    height={lengthFt * scale}
                    fill="#FFFFFF"
                    stroke="#141518"
                    strokeWidth="2.5"
                  />

                  {/* Setback Dashed Envelope */}
                  <rect
                    x={pad + currentConcept.setbacksFt.side * scale}
                    y={pad + currentConcept.setbacksFt.rear * scale}
                    width={(widthFt - currentConcept.setbacksFt.side) * scale}
                    height={
                      (lengthFt -
                        currentConcept.setbacksFt.front -
                        currentConcept.setbacksFt.rear) *
                      scale
                    }
                    fill="none"
                    stroke="#C5A059"
                    strokeWidth="1.2"
                    strokeDasharray="5 4"
                  />

                  {/* Rooms with Doors, Windows & Dimensions */}
                  {currentFloor.rooms.map((rm) => {
                    const rx = pad + rm.xFt * scale;
                    const ry = pad + rm.yFt * scale;
                    const rw = rm.widthFt * scale;
                    const rh = rm.lengthFt * scale;

                    return (
                      <g key={rm.id}>
                        <rect
                          x={rx}
                          y={ry}
                          width={rw}
                          height={rh}
                          fill={zoneFill[rm.zone] || '#FAF9F5'}
                          stroke="#141518"
                          strokeWidth={rm.zone === 'outdoor' ? 1.2 : 2.2}
                        />

                        {/* Door Swing Arc Indicator */}
                        {rm.doors.includes('S') && rw > 28 && (
                          <path
                            d={`M ${rx + 10} ${ry + rh} L ${rx + 10} ${ry + rh - 14} A 14 14 0 0 1 ${
                              rx + 24
                            } ${ry + rh}`}
                            fill="none"
                            stroke="#9F7B38"
                            strokeWidth="1.3"
                          />
                        )}
                        {rm.doors.includes('E') && rh > 28 && (
                          <path
                            d={`M ${rx + rw} ${ry + 14} L ${rx + rw - 14} ${ry + 14} A 14 14 0 0 0 ${
                              rx + rw
                            } ${ry + 28}`}
                            fill="none"
                            stroke="#9F7B38"
                            strokeWidth="1.3"
                          />
                        )}

                        {/* Double-Line Glazed Window Markers */}
                        {rm.windows.includes('N') && rw > 32 && (
                          <rect
                            x={rx + rw * 0.25}
                            y={ry - 2}
                            width={rw * 0.5}
                            height={4}
                            fill="#60A5FA"
                            stroke="#1E3A8A"
                            strokeWidth="0.7"
                          />
                        )}
                        {rm.windows.includes('S') && rw > 32 && (
                          <rect
                            x={rx + rw * 0.25}
                            y={ry + rh - 2}
                            width={rw * 0.5}
                            height={4}
                            fill="#60A5FA"
                            stroke="#1E3A8A"
                            strokeWidth="0.7"
                          />
                        )}

                        {/* Staircase Treads inside Stair Room */}
                        {rm.name.toLowerCase().includes('stair') && (
                          <g>
                            {Array.from({ length: 7 }).map((_, ti) => (
                              <line
                                key={ti}
                                x1={rx + rw - 28}
                                y1={ry + 12 + ti * 6}
                                x2={rx + rw - 6}
                                y2={ry + 12 + ti * 6}
                                stroke="#5A5E6B"
                                strokeWidth="1"
                              />
                            ))}
                          </g>
                        )}

                        {/* Room Name & Dimensions */}
                        <text
                          x={rx + rw / 2}
                          y={ry + rh / 2 - 4}
                          textAnchor="middle"
                          fill="#141518"
                          fontSize={rw < 95 ? '7.5' : '9'}
                          fontWeight="700"
                        >
                          {rm.name.length > 24 ? `${rm.name.slice(0, 23)}…` : rm.name}
                        </text>
                        <text
                          x={rx + rw / 2}
                          y={ry + rh / 2 + 8}
                          textAnchor="middle"
                          fill="#5A5E6B"
                          fontSize="7.8"
                          fontWeight="600"
                        >
                          {rm.widthFt}&apos; × {rm.lengthFt}&apos;
                        </text>
                      </g>
                    );
                  })}

                  {/* Dimension Callouts & Road Label */}
                  <text
                    x={svgW / 2}
                    y={18}
                    textAnchor="middle"
                    fill="#141518"
                    fontSize="10"
                    fontWeight="700"
                  >
                    REAR BOUNDARY — {widthFt} FT
                  </text>
                  <text
                    x={svgW / 2}
                    y={svgH - 10}
                    textAnchor="middle"
                    fill="#9F7B38"
                    fontSize="10.5"
                    fontWeight="700"
                  >
                    ▲ MAIN ROAD ENTRY / FRONT GATE ({widthFt} FT) ▲
                  </text>
                  <text
                    x={14}
                    y={svgH / 2}
                    textAnchor="middle"
                    fill="#141518"
                    fontSize="10"
                    fontWeight="700"
                    transform={`rotate(-90 14 ${svgH / 2})`}
                  >
                    PLOT DEPTH — {lengthFt} FT
                  </text>
                </svg>
              </div>

              {/* Legend & Daylighting / Ventilation Concept Bar */}
              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-2xl bg-alabaster p-3.5 border border-charcoal/10">
                  <p className="font-bold text-charcoal flex items-center gap-1.5">
                    <Wind className="h-4 w-4 text-emerald-700" />
                    Cross-Ventilation Strategy
                  </p>
                  <p className="mt-1 text-charcoal-muted">
                    {currentConcept.elevations.ventilationStrategy}
                  </p>
                </div>
                <div className="rounded-2xl bg-alabaster p-3.5 border border-charcoal/10">
                  <p className="font-bold text-charcoal flex items-center gap-1.5">
                    <Sun className="h-4 w-4 text-amber-600" />
                    Natural & Night Architectural Lighting
                  </p>
                  <p className="mt-1 text-charcoal-muted">
                    {currentConcept.elevations.lightingConcept}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: FRONT & SIDE ARCHITECTURAL ELEVATIONS (TECHNICAL SVG) */}
          {activeTab === 'elevations' && (
            <div className="space-y-5">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Front Elevation SVG */}
                <div className="rounded-2xl border border-charcoal/15 bg-[#FBF9F4] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                    Front Architectural Elevation ({style})
                  </p>
                  <svg viewBox="0 0 360 270" className="w-full h-auto">
                    {/* Ground Line */}
                    <line x1="15" y1="235" x2="345" y2="235" stroke="#141518" strokeWidth="2.5" />
                    {/* Plinth +2.5ft */}
                    <rect x="50" y="220" width="260" height="15" fill="#D6D1C7" stroke="#141518" />
                    {/* Ground Floor Mass */}
                    <rect x="55" y="142" width="165" height="78" fill="#F4F1EA" stroke="#141518" strokeWidth="1.8" />
                    {/* Car Porch Canopy */}
                    <rect x="220" y="142" width="90" height="8" fill="#1E2025" />
                    <rect x="295" y="150" width="10" height="70" fill="#1E2025" />
                    {/* Ground Glazing (Arched for Spanish/Mediterranean/Traditional, Rectilinear otherwise) */}
                    {style === 'Spanish' || style === 'Mediterranean' || style === 'Traditional Pakistani' ? (
                      <path
                        d="M 80 220 L 80 172 A 28 24 0 0 1 136 172 L 136 220 Z"
                        fill="#BFD7EA"
                        stroke="#7A4B2A"
                        strokeWidth="2"
                      />
                    ) : (
                      <rect x="75" y="155" width="95" height="65" fill="#BFD7EA" stroke="#141518" strokeWidth="1.5" />
                    )}
                    {/* First Floor Cantilever Slab + Gold Band */}
                    <rect x="45" y="133" width="270" height="9" fill="#1E2025" />
                    <line x1="45" y1="138" x2="315" y2="138" stroke="#C5A059" strokeWidth="2" />
                    {/* First Floor Mass */}
                    <rect x="55" y="62" width="235" height="71" fill="#F5F2EB" stroke="#141518" strokeWidth="1.8" />
                    {/* Vertical Timber Louvers */}
                    {Array.from({ length: 7 }).map((_, li) => (
                      <line
                        key={li}
                        x1={70 + li * 8}
                        y1="65"
                        x2={70 + li * 8}
                        y2="132"
                        stroke="#7A4B2A"
                        strokeWidth="3"
                      />
                    ))}
                    {/* Upper Glazing & Glass Balcony Railing */}
                    <rect x="145" y="74" width="120" height="58" fill="#BFD7EA" stroke="#141518" strokeWidth="1.4" />
                    <rect x="48" y="112" width="262" height="21" fill="rgba(184,212,227,0.35)" stroke="#64748B" />
                    {/* Roof Parapet / Clay Roof */}
                    {style === 'Spanish' || style === 'Mediterranean' ? (
                      <polygon points="45,62 172,38 300,62" fill="#A8553A" stroke="#141518" strokeWidth="1.5" />
                    ) : (
                      <rect x="48" y="46" width="250" height="16" fill="#1E2025" />
                    )}
                    {/* Height Datum Labels */}
                    <text x="318" y="233" fontSize="7.5" fill="#5A5E6B">±0&apos; Road</text>
                    <text x="318" y="138" fontSize="7.5" fill="#5A5E6B">+14&apos; Slab</text>
                    <text x="318" y="52" fontSize="7.5" fill="#9F7B38" fontWeight="700">+34.5&apos; Max</text>
                  </svg>
                </div>

                {/* Side Elevation SVG */}
                <div className="rounded-2xl border border-charcoal/15 bg-[#FBF9F4] p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-charcoal mb-2">
                    Side Architectural Elevation & Solar Tilt
                  </p>
                  <svg viewBox="0 0 360 270" className="w-full h-auto">
                    <line x1="15" y1="235" x2="345" y2="235" stroke="#141518" strokeWidth="2.5" />
                    <rect x="40" y="220" width="275" height="15" fill="#D6D1C7" stroke="#141518" />
                    <rect x="55" y="60" width="225" height="160" fill="#F4F1EA" stroke="#141518" strokeWidth="1.8" />
                    <line x1="50" y1="140" x2="305" y2="140" stroke="#1E2025" strokeWidth="6" />
                    {/* Side Ventilation Windows & Stair Atrium */}
                    <rect x="95" y="82" width="38" height="42" fill="#BFD7EA" stroke="#141518" />
                    <rect x="95" y="160" width="38" height="42" fill="#BFD7EA" stroke="#141518" />
                    <rect x="175" y="75" width="32" height="135" fill="#BFD7EA" stroke="#C5A059" strokeWidth="1.8" />
                    {/* Stair Mumty & South-Tilted Solar Panels */}
                    <rect x="165" y="32" width="56" height="28" fill="#1E2025" />
                    <line x1="72" y1="56" x2="145" y2="42" stroke="#102542" strokeWidth="5" />
                    <text x="74" y="36" fontSize="8" fill="#0F4C3A" fontWeight="700">
                      {currentConcept.solarKwRecommended} kW Solar (31° Tilt)
                    </text>
                  </svg>
                </div>
              </div>

              <div className="rounded-2xl bg-alabaster p-4 border border-charcoal/10 text-xs">
                <p className="font-bold text-charcoal">
                  Exterior Material Specification ({style}):
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {currentConcept.elevations.facadeMaterials.map((mat) => (
                    <span
                      key={mat}
                      className="rounded-full bg-white px-3 py-1 font-medium text-charcoal border border-charcoal/10"
                    >
                      {mat}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EMBEDDED 3D HOUSE VISUALIZATION */}
          {activeTab === '3d' && (
            <LuxuryVilla3D
              viewMode="furnished"
              lightingMode="day"
              cutaway={false}
              showSolar={true}
              plotPreset={
                widthFt <= 28 ? '5 Marla' : widthFt >= 45 ? '1 Kanal' : '10 Marla'
              }
              className="h-[480px] w-full"
            />
          )}
        </div>

        {/* RIGHT COLUMN: REAL-TIME LEAD ARCHITECT WHATSAPP INTEGRATION (03054507020) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-3xl border border-gold/45 bg-charcoal p-6 text-white shadow-luxury space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-gold-light">
              <Compass className="h-3.5 w-3.5" />
              Live DB Architect Desk
            </span>

            <div>
              <h3 className="font-serif text-2xl font-bold">
                {primaryArchitect?.firm_name
                  ? String(primaryArchitect.firm_name)
                  : 'Primary Lead Architect'}
              </h3>
              <p className="mt-1 text-xs text-white/70">
                {String(
                  primaryArchitect?.contact_title ||
                    'Designated Lahore Architectural Consultation'
                )}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-white/65">Direct Contact:</span>
                <a
                  href={primaryArchitectWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-emerald-300 underline"
                >
                  {String(primaryArchitect?.display_phone || '03054507020')}
                </a>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/65">Design Rate / Sq.Ft.:</span>
                <span className="font-semibold text-gold-light">
                  {primaryArchitect?.rate_per_sqft_pkr
                    ? `PKR ${String(primaryArchitect.rate_per_sqft_pkr)} / sq.ft.`
                    : 'Admin-Editable Live Field'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/65">Official Portfolio:</span>
                {primaryArchitect?.instagram_url ? (
                  <a
                    href={String(primaryArchitect.instagram_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-gold-light underline"
                  >
                    View Portfolio <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-[11px] text-white/60">
                    Admin-Editable Live Field
                  </span>
                )}
              </div>
            </div>

            <a
              href={primaryArchitectWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3.5 text-xs font-bold text-white hover:bg-emerald-500 transition-colors"
            >
              <MessageCircle className="h-4 w-4" />
              Chat with Architect on WhatsApp (03054507020)
            </a>

            <Link
              href="/admin"
              className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 py-2 text-[11px] font-semibold text-white/75 hover:border-gold hover:text-white"
            >
              <Settings2 className="h-3.5 w-3.5 text-gold" />
              Update Firm Profile & Rates in Admin CMS
            </Link>
          </div>

          {/* Verified Lahore Directory Reference Records from SQL */}
          {secondaryArchitects.map((arch) => (
            <div
              key={String(arch.id)}
              className="rounded-2xl border border-charcoal/10 bg-white p-5 text-xs space-y-2"
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider text-gold-dark">
                Verified Live Web Directory Record
              </span>
              <h4 className="font-serif text-lg font-bold text-charcoal">
                {String(arch.firm_name)}
              </h4>
              <p className="text-charcoal-slate">{String(arch.address)}</p>
              <div className="flex flex-wrap gap-3 pt-1">
                {Boolean(arch.website_url) && (
                  <a
                    href={String(arch.website_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-charcoal hover:text-gold-dark underline"
                  >
                    Official Website <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {Boolean(arch.instagram_url) && (
                  <a
                    href={String(arch.instagram_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-gold-dark underline"
                  >
                    Official Instagram <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
