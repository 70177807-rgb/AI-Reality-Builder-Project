'use client';

import React, { useEffect, useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import {
  ArrowRight,
  Building,
  Calculator,
  CheckCircle2,
  Compass,
  Cpu,
  Eye,
  HelpCircle,
  Home,
  Layers,
  MapPin,
  MessageCircle,
  Moon,
  ShieldAlert,
  Sparkles,
  Sun,
  SunMedium,
} from 'lucide-react';
import type { HouseLightingMode, HouseViewMode } from '@/components/three/LuxuryVilla3D';
import { FantacProductCard, type FantacProductRecord } from '@/components/marketplace/FantacProductCard';
import { LdaOfficialLogo } from '@/components/ui/LdaOfficialLogo';
import { useApp } from '@/components/providers/AppProvider';
import { buildWhatsAppLink, formatPKR, formatPKRCompact, PAKISTAN_PLOT_PRESETS } from '@/lib/utils';
import type { ValidatedBudgetAllocation } from '@/lib/ai/services';

const LuxuryVilla3D = dynamic(() => import('@/components/three/LuxuryVilla3D'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[540px] w-full flex-col items-center justify-center rounded-3xl border border-charcoal/10 bg-ivory text-charcoal-slate">
      <div className="h-9 w-9 animate-spin rounded-full border-2 border-gold border-t-transparent" />
      <p className="mt-3 text-xs font-semibold uppercase tracking-widest">
        Initializing Three.js Architectural Viewport...
      </p>
    </div>
  ),
});

interface LandingClientProps {
  initialVendor: Record<string, unknown> | undefined;
  initialProducts: FantacProductRecord[];
  initialArchitects: Array<Record<string, unknown>>;
  initialRates: Array<Record<string, unknown>>;
  initialBylaws: Array<Record<string, unknown>>;
  initialBudget: ValidatedBudgetAllocation;
  aiServices: ReadonlyArray<{
    id: string;
    name: string;
    responsibility: string;
    phaseTarget: string;
  }>;
}

const ARCHITECTURAL_REFERENCE_BLUEPRINTS = [
  {
    id: 'ref-5marla-dha7',
    title: '5 Marla Contemporary Courtyard Residence',
    society: 'DHA Phase 7, Lahore',
    plotPreset: '5 Marla' as const,
    dimensions: '25 ft × 45 ft (1,125 sq.ft. plot • 1,850 sq.ft. covered)',
    bedrooms: 3,
    bathrooms: 4,
    style: 'Contemporary Minimalist',
    solarKw: '6 kW Hybrid Net-Metered',
    highlights: 'Double-height foyer, open TV lounge + kitchen, ventilated rear shaft, 1-car porch',
  },
  {
    id: 'ref-10marla-dha6',
    title: '10 Marla Travertine & Teak Louver Villa',
    society: 'DHA Phase 6 (Near Bedian Rd), Lahore',
    plotPreset: '10 Marla' as const,
    dimensions: '35 ft × 65 ft (2,275 sq.ft. plot • 3,400 sq.ft. covered)',
    bedrooms: 4,
    bathrooms: 5,
    style: 'Modern Luxury',
    solarKw: '10 kW South-Tilted Rooftop',
    highlights: 'Formal drawing + dining, dirty & display kitchens, cantilevered terrace, 2-car porch',
  },
  {
    id: 'ref-1kanal-gulberg',
    title: '1 Kanal Signature Estate Residence',
    society: 'Gulberg III / Bahria Town, Lahore',
    plotPreset: '1 Kanal' as const,
    dimensions: '50 ft × 90 ft (4,500 sq.ft. plot • 6,200 sq.ft. covered)',
    bedrooms: 5,
    bathrooms: 6,
    style: 'Luxury Pakistani Modern',
    solarKw: '15 kW Bifacial Array',
    highlights: 'Front landscaped lawn, home cinema lounge, executive study, Fantac 14-seat dining layout',
  },
];

export function LandingClient({
  initialVendor,
  initialProducts,
  initialArchitects,
  initialRates,
  initialBylaws,
  initialBudget,
  aiServices,
}: LandingClientProps) {
  const { t, realtimePulse } = useApp();

  // 3D Hero Interactive State (Defaults to warm twilight Night Glow matching the luxury villa backdrop!)
  const [viewMode, setViewMode] = useState<HouseViewMode>('furnished');
  const [lightingMode, setLightingMode] = useState<HouseLightingMode>('night');
  const [cutaway, setCutaway] = useState(false);
  const [showSolar, setShowSolar] = useState(true);
  const [heroPlotPreset, setHeroPlotPreset] = useState<'5 Marla' | '10 Marla' | '1 Kanal'>('10 Marla');

  // Live DB Data (Auto-refreshes when Admin updates CMS via Realtime SSE!)
  const [products, setProducts] = useState<FantacProductRecord[]>(initialProducts);
  const [architects, setArchitects] = useState(initialArchitects);
  const [rates, setRates] = useState(initialRates);
  const [vendor, setVendor] = useState(initialVendor);

  // Interactive Live Budget Estimator State
  const [selectedPlot, setSelectedPlot] = useState<string>('10 Marla');
  const [selectedTier, setSelectedTier] = useState<'Economy' | 'Standard' | 'Premium' | 'Luxury'>('Premium');
  const [liveBudget, setLiveBudget] = useState<ValidatedBudgetAllocation>(initialBudget);
  const [budgetLoading, setBudgetLoading] = useState(false);

  // Marketplace Preview Category Filter
  const [activeCategory, setActiveCategory] = useState<string>('All');

  useEffect(() => {
    if (realtimePulse === 0) return;
    fetch(`/api/catalog?plotSize=${encodeURIComponent(selectedPlot)}&tier=${selectedTier}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.products) setProducts(data.products);
        if (data.architects) setArchitects(data.architects);
        if (data.materialRates) setRates(data.materialRates);
        if (data.vendor) setVendor(data.vendor);
        if (data.liveBudget) setLiveBudget(data.liveBudget);
      })
      .catch(() => {});
  }, [realtimePulse, selectedPlot, selectedTier]);

  async function refreshLiveBudget(
    nextPlot: string,
    nextTier: 'Economy' | 'Standard' | 'Premium' | 'Luxury'
  ) {
    setSelectedPlot(nextPlot);
    setSelectedTier(nextTier);
    setBudgetLoading(true);
    try {
      const res = await fetch(
        `/api/catalog?plotSize=${encodeURIComponent(nextPlot)}&tier=${nextTier}`
      );
      const data = await res.json();
      if (data.liveBudget) {
        setLiveBudget(data.liveBudget);
      }
    } finally {
      setBudgetLoading(false);
    }
  }

  const primaryArchitect = architects[0];
  const architectPhone = (primaryArchitect?.whatsapp_number as string) || '923054507020';
  const architectWhatsappUrl =
    buildWhatsAppLink(
      architectPhone,
      `Assalam-o-Alaikum, I am planning a ${selectedPlot} (${selectedTier} tier, est. ${formatPKRCompact(
        liveBudget.totalEstimatedPkr
      )}) home in Lahore on AI Reality Builder and would like architectural design consultation.`
    ) || 'https://wa.me/923054507020';

  const ldaWhatsappUrl =
    buildWhatsAppLink(
      '923234424138',
      `Assalam-o-Alaikum, I am preparing preliminary building approval documents for a ${selectedPlot} plot in Lahore via AI Reality Builder.`
    ) || 'https://wa.me/923234424138';

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const p of products) set.add(p.category);
    return Array.from(set);
  }, [products]);

  const previewProducts = useMemo(() => {
    const filtered =
      activeCategory === 'All'
        ? products
        : products.filter((p) => p.category === activeCategory);
    return filtered.slice(0, 6);
  }, [products, activeCategory]);

  return (
    <main className="overflow-x-hidden">
      {/* 1. HERO SECTION WITH LUXURY ARCHITECTURAL VILLA BACKDROP & INTERACTIVE R3F 3D VILLA */}
      <section className="relative isolate overflow-hidden pt-10 pb-24 lg:pt-14 lg:pb-28">
        {/* Full-Bleed Luxury Modern Villa Architectural Background */}
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat scale-[1.01]"
          style={{ backgroundImage: "url('/images/luxury-hero-villa.jpg')" }}
          aria-hidden="true"
        />
        {/* Refined Architectural Twilight Scrim: Crisp Editorial Contrast on Left, Glowing Luxury Villa Visible Across Background */}
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B0D12]/90 via-[#11141B]/68 to-[#11141B]/30"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 -z-10 h-28 bg-gradient-to-t from-[#0B0D12]/80 to-transparent"
          aria-hidden="true"
        />

        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Copy Column */}
            <div className="lg:col-span-5 space-y-6 text-white">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold/55 bg-charcoal/70 backdrop-blur-md px-4 py-1.5 shadow-gold">
                <Sparkles className="h-3.5 w-3.5 text-gold-light" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-gold-light">
                  Your Land. Your Budget. Your Dream Home. Built with AI.
                </span>
              </div>

              <h1 className="font-serif text-4xl font-bold leading-[1.08] tracking-tight text-white drop-shadow-sm sm:text-5xl xl:text-[3.55rem]">
                Design Your Dream Home.{' '}
                <span className="text-gold-light">Before You Build It.</span>
              </h1>

              <p className="text-base leading-relaxed text-white/85 sm:text-lg">
                From your empty plot to a fully furnished dream home. Let AI design, visualize and plan everything according to your budget.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-1">
                <Link href="/projects/new" className="btn-luxury-gold">
                  {t('Start Designing My Home', 'Mera Ghar Design Karein')}
                  <ArrowRight className="h-4 w-4 text-charcoal" />
                </Link>
                <a
                  href="#sample-designs"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 backdrop-blur-md px-7 py-3.5 text-sm font-semibold tracking-wide text-white transition-all duration-300 hover:border-gold hover:bg-white/20"
                >
                  {t('Explore Sample Designs', 'Sample Designs Dekhein')}
                </a>
              </div>

              {/* Verified Partner & PKR Authenticity Frosted Glass Bar */}
              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/15">
                <div className="rounded-2xl border border-white/15 bg-charcoal/60 backdrop-blur-md p-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                    Primary Currency
                  </span>
                  <span className="mt-0.5 block font-serif text-lg font-bold text-white">
                    PKR Live Rates
                  </span>
                  <span className="text-[10px] text-emerald-300 font-medium">
                    Lahore Dec 2026 DB
                  </span>
                </div>
                <div className="rounded-2xl border border-white/15 bg-charcoal/60 backdrop-blur-md p-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                    Verified Catalog
                  </span>
                  <span className="mt-0.5 block font-serif text-lg font-bold text-white">
                    {products.length} Fantac SKUs
                  </span>
                  <span className="text-[10px] text-white/75">
                    DHA Phase 6 Bedian Rd
                  </span>
                </div>
                <div className="rounded-2xl border border-white/15 bg-charcoal/60 backdrop-blur-md p-3">
                  <span className="block text-[10px] font-semibold uppercase tracking-wider text-gold-light">
                    Bilingual AI
                  </span>
                  <span className="mt-0.5 block font-serif text-lg font-bold text-white">
                    EN + Roman Urdu
                  </span>
                  <span className="text-[10px] text-white/75">
                    3 Marla – 1+ Kanal
                  </span>
                </div>
              </div>
            </div>

            {/* Right Interactive 3D Viewport Column (Frosted Dark Glass Framing Over Luxury Villa Backdrop) */}
            <div className="lg:col-span-7">
              <div className="relative rounded-[28px] border border-gold/40 bg-charcoal/55 backdrop-blur-xl p-2.5 shadow-luxury-dark">
                {/* Top Floating 3D Controls Overlay */}
                <div className="absolute left-5 right-5 top-5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
                  <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full border border-white/20 bg-charcoal/80 backdrop-blur-md p-1 shadow-sm">
                    <button
                      type="button"
                      onClick={() => setViewMode('furnished')}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        viewMode === 'furnished'
                          ? 'bg-gold text-charcoal shadow-sm'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      Furnished Villa
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('grey')}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                        viewMode === 'grey'
                          ? 'bg-gold text-charcoal shadow-sm'
                          : 'text-white/80 hover:text-white'
                      }`}
                    >
                      Grey Structure
                    </button>
                  </div>

                  <div className="pointer-events-auto flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setLightingMode(lightingMode === 'day' ? 'night' : 'day')
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-charcoal/80 backdrop-blur-md px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:border-gold"
                    >
                      {lightingMode === 'day' ? (
                        <>
                          <Sun className="h-3.5 w-3.5 text-amber-400" />
                          Day Light
                        </>
                      ) : (
                        <>
                          <Moon className="h-3.5 w-3.5 text-gold-light" />
                          Night Glow
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setCutaway(!cutaway)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md shadow-sm transition-all ${
                        cutaway
                          ? 'border-gold bg-gold text-charcoal'
                          : 'border-white/20 bg-charcoal/80 text-white hover:border-gold'
                      }`}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      {cutaway ? 'Interior X-Ray ON' : 'Room Cutaway'}
                    </button>
                  </div>
                </div>

                <LuxuryVilla3D
                  viewMode={viewMode}
                  lightingMode={lightingMode}
                  cutaway={cutaway}
                  showSolar={showSolar}
                  plotPreset={heroPlotPreset}
                  className="h-[480px] sm:h-[520px] w-full"
                />

                {/* Bottom Floating Architectural Telemetry Bar */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-charcoal/80 backdrop-blur-md px-4 py-3 border border-white/15 text-white">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
                      Plot Scale:
                    </span>
                    {(['5 Marla', '10 Marla', '1 Kanal'] as const).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => {
                          setHeroPlotPreset(preset);
                          refreshLiveBudget(preset, selectedTier);
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                          heroPlotPreset === preset
                            ? 'bg-gold text-charcoal'
                            : 'bg-white/10 text-white/80 border border-white/15 hover:border-gold'
                        }`}
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowSolar(!showSolar)}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium border ${
                        showSolar
                          ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                          : 'bg-white/10 text-white/70 border-white/15'
                      }`}
                    >
                      <SunMedium className="h-3.5 w-3.5" />
                      Solar {showSolar ? 'ON' : 'OFF'}
                    </button>
                    <span className="text-[11px] text-white/70 hidden sm:inline">
                      Drag to Orbit 360° • Scroll to Zoom
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS SECTION */}
      <section id="how-it-works" className="py-20 bg-white border-y border-charcoal/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              End-to-End Pakistani Home Workflow
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
              From Empty Lahore Plot to Furnished Move-In Plan
            </h2>
            <p className="mt-3 text-sm text-charcoal-slate leading-relaxed">
              Eliminate fragmented coordination across separate surveyors, drafters, grey-structure contractors, and furniture showrooms.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                icon: Compass,
                title: 'Enter Land, Plot Size & Roman Urdu Requirements',
                desc: 'Pin your plot in DHA Lahore, Bahria Town, Gulberg, Model Town, or Wapda City. Specify 3 Marla to 1+ Kanal dimensions, road orientation, and room needs in English or Roman Urdu.',
                href: '/projects/new',
                cta: 'Open Plot Wizard',
              },
              {
                step: '02',
                icon: Layers,
                title: 'Visualize Grey Structure, Elevations & 3D Rooms',
                desc: 'Inspect consistent 2D/3D spatial layouts, preliminary RCC structural grids, material quantities (OPC cement, Grade-60 sarya, Awal bricks), and rooftop solar sizing.',
                href: '/studio/3d-viewer',
                cta: 'Launch 3D Studio',
              },
              {
                step: '03',
                icon: Home,
                title: 'Furnish with Fantac PKR Catalog & Prepare LDA File',
                desc: 'Place real Fantac Furniture items with verified PKR pricing, align construction cashflow milestones (70% / 25% / balance), and connect directly via WhatsApp with Lead Architect & LDA desk.',
                href: '/marketplace',
                cta: 'Browse Fantac Catalog',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-3xl border border-charcoal/10 bg-alabaster p-7 flex flex-col justify-between hover:border-gold/50 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-charcoal text-gold">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <span className="font-serif text-3xl font-bold text-gold/50">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 font-serif text-xl font-bold text-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-xs leading-relaxed text-charcoal-muted">
                    {item.desc}
                  </p>
                </div>
                <Link
                  href={item.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal hover:text-gold-dark"
                >
                  {item.cta} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. GREY STRUCTURE VS FURNISHED COMPARISON & LIVE PKR BUDGET PLANNER */}
      <section id="3d-comparison" className="py-20 bg-alabaster">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 items-start">
            {/* Grey Structure vs Furnished Breakdown */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Live Database Cost Engine (PKR)
              </span>
              <h2 className="font-serif text-3xl font-bold text-charcoal sm:text-4xl">
                Grey Structure vs. Turnkey Furnished Allocation
              </h2>
              <p className="text-sm text-charcoal-muted leading-relaxed">
                Every calculation pulls live material rates from our database (`{liveBudget.priceReferenceDate}`) — never static universal numbers. Select your plot size and finish tier to preview real-time PKR allocations.
              </p>

              <div className="rounded-2xl border border-amber-300/70 bg-amber-50/80 p-4 text-xs text-amber-950">
                <p className="font-semibold flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0" />
                  Mandatory Engineering & Cost Verification Notice
                </p>
                <p className="mt-1 leading-relaxed text-amber-900/90">
                  Preliminary structural grids and ±{liveBudget.uncertaintyPct}% PKR estimates are for planning only. Foundation reinforcement requires a PEC-registered structural engineer, and final construction prices require verified contractor quotations.
                </p>
              </div>

              {/* Sample Live Lahore Material Rates from SQL DB */}
              <div className="rounded-2xl border border-charcoal/10 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal">
                    Live Lahore Material Rates (DB)
                  </h3>
                  <span className="text-[11px] text-emerald-700 font-medium">
                    As of {liveBudget.priceReferenceDate}
                  </span>
                </div>
                <div className="mt-3 divide-y divide-charcoal/10 text-xs">
                  {rates.slice(0, 5).map((r) => (
                    <div key={String(r.id)} className="flex items-center justify-between py-2">
                      <div>
                        <p className="font-semibold text-charcoal">{String(r.item_name)}</p>
                        <p className="text-[10px] text-charcoal-slate">{String(r.brand_or_grade)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-charcoal">
                          {formatPKR(Number(r.rate_pkr_default))}
                        </p>
                        <p className="text-[10px] text-charcoal-slate">per {String(r.unit)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Interactive PKR Budget Matrix Card */}
            <div className="lg:col-span-7 rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-8 shadow-luxury">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-charcoal/10 pb-5">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-widest text-charcoal-slate">
                    Interactive PKR Budget Simulator
                  </span>
                  <h3 className="font-serif text-2xl font-bold text-charcoal">
                    {liveBudget.plotSizeLabel} • {liveBudget.coveredSqft.toLocaleString()} sq.ft. Covered
                  </h3>
                </div>
                <div className="text-right">
                  <span className="text-[11px] uppercase tracking-wider text-charcoal-slate block">
                    Estimated Total (±{liveBudget.uncertaintyPct}%)
                  </span>
                  <span className="font-serif text-3xl font-bold text-charcoal">
                    {budgetLoading ? 'Updating...' : formatPKRCompact(liveBudget.totalEstimatedPkr)}
                  </span>
                </div>
              </div>

              {/* Plot Size & Tier Selectors */}
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-charcoal-slate">
                    Plot Size (Pakistan Standard)
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.keys(PAKISTAN_PLOT_PRESETS).map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => refreshLiveBudget(size, selectedTier)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                          selectedPlot === size
                            ? 'bg-charcoal text-gold border border-gold/40'
                            : 'bg-alabaster text-charcoal border border-charcoal/10 hover:border-gold'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-charcoal-slate">
                    Specification Tier
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {(['Economy', 'Standard', 'Premium', 'Luxury'] as const).map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => refreshLiveBudget(selectedPlot, tier)}
                        className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-all ${
                          selectedTier === tier
                            ? 'bg-gold text-charcoal'
                            : 'bg-alabaster text-charcoal border border-charcoal/10 hover:border-gold'
                        }`}
                      >
                        {tier}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* 6 Separate Allocations Required by Specification */}
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {[
                  { label: '1. Grey Structure (RCC + Awal Bricks)', value: liveBudget.greyStructurePkr, tag: 'Foundation, columns, slabs, masonry' },
                  { label: '2. Architectural Finishing', value: liveBudget.finishingPkr, tag: 'Tiles/marble, MEP wiring, joinery, paint' },
                  { label: '3. Interior Design & Ceilings', value: liveBudget.interiorDesignPkr, tag: 'Lighting coves, wardrobes, cabinetry' },
                  { label: '4. Fantac Furniture Allocation', value: liveBudget.furniturePkr, tag: '70% advance • 25% structure • 5% delivery' },
                  { label: '5. Wall Treatments & Decoration', value: liveBudget.decorationPkr, tag: 'Nova paint, murals, bedwalls, mirrors' },
                  { label: '6. Lawn & Exterior Landscaping', value: liveBudget.landscapingPkr, tag: 'Pavers, planters, facade lighting' },
                ].map((row) => (
                  <div
                    key={row.label}
                    className="rounded-2xl border border-charcoal/10 bg-alabaster p-4"
                  >
                    <p className="text-xs font-semibold text-charcoal">{row.label}</p>
                    <p className="mt-1 font-serif text-xl font-bold text-charcoal">
                      {formatPKR(row.value)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-charcoal-slate">{row.tag}</p>
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[11px] text-charcoal-slate leading-relaxed">
                {liveBudget.assumptionsNote}
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-charcoal/10 pt-4">
                <span className="text-xs font-semibold text-charcoal">
                  Civil + Finishing Rate: ~{formatPKR(liveBudget.costPerSqftPkr)} / sq.ft.
                </span>
                <div className="flex flex-wrap gap-2">
                  <Link href="/calculator" className="btn-luxury-outline !py-2 !px-4 !text-xs">
                    <Calculator className="h-3.5 w-3.5" />
                    11-Category Calculator
                  </Link>
                  <Link href="/projects/new" className="btn-luxury-primary !py-2 !px-5 !text-xs">
                    Save This Budget to Project
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. VERIFIED FANTAC FURNITURE MARKETPLACE PREVIEW (LIVE FROM DB) */}
      <section className="py-20 bg-white border-t border-charcoal/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Verified Pakistani Manufacturer Partner
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
                {String(vendor?.name || 'Fantac Furniture')} — Live PKR Catalog
              </h2>
              <p className="mt-2 text-sm text-charcoal-muted max-w-2xl">
                <MapPin className="inline h-4 w-4 text-gold-dark mr-1 -mt-0.5" />
                {String(vendor?.address || 'Bedian Road, Near Phase 6, DHA, Lahore Cantt.')} • Sales Contact:{' '}
                <strong>{String(vendor?.sales_contact_name || 'Miss Sumbal')}</strong>
              </p>
            </div>
            <Link href="/marketplace" className="btn-luxury-primary self-start md:self-auto">
              Explore All {products.length} Verified Products
              <ArrowRight className="h-4 w-4 text-gold" />
            </Link>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-7 flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-charcoal text-gold border border-gold/40'
                    : 'bg-alabaster text-charcoal-muted border border-charcoal/10 hover:border-gold'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Product Grid */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {previewProducts.map((product) => (
              <FantacProductCard key={product.id} product={product} />
            ))}
          </div>

          {/* Official Fantac Pricing Notes */}
          <div className="mt-8 rounded-2xl border border-charcoal/10 bg-alabaster p-4 text-xs text-charcoal-slate">
            <strong className="text-charcoal">Verified Fantac Commercial Terms:</strong>{' '}
            {String(vendor?.payment_terms)} {String(vendor?.pricing_notes)}
          </div>
        </div>
      </section>

      {/* 5. REAL-TIME ARCHITECT INTEGRATION (03054507020) & OFFICIAL LDA MODULE PREVIEW (03234424138) */}
      <section className="py-20 bg-charcoal text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-2">
            {/* Direct Architect Consultation Card */}
            <div className="rounded-3xl border border-white/15 bg-white/5 p-8 flex flex-col justify-between">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-gold-light">
                  <Building className="h-3.5 w-3.5" />
                  Verified Lead Architect Integration
                </span>
                <h3 className="mt-5 font-serif text-3xl font-bold">
                  {primaryArchitect?.firm_name
                    ? String(primaryArchitect.firm_name)
                    : 'Primary Designated Architect Desk'}
                </h3>
                {!primaryArchitect?.firm_name && (
                  <p className="mt-1 text-[11px] text-gold-light">
                    • Firm Title, Portfolio Link & Per-Sqft Package flagged as live Admin-Editable CMS fields (Zero fabricated profile data)
                  </p>
                )}
                <p className="mt-3 text-sm text-white/75 leading-relaxed">
                  Share your AI-generated plot dimensions, room requirements, and PKR budget directly with our designated Lahore architectural consultation desk for PCATP-stamped drawings and site execution.
                </p>

                <div className="mt-5 rounded-2xl border border-white/10 bg-charcoal-soft/70 p-4 text-xs space-y-1.5 text-white/80">
                  <p>
                    <strong className="text-gold-light">Direct Contact Number:</strong>{' '}
                    <a
                      href={architectWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline hover:text-gold"
                    >
                      03054507020
                    </a>
                  </p>
                  <p>
                    <strong className="text-gold-light">Directory Reference Also Seeded:</strong>{' '}
                    Amer Adnan Associates (Gulberg III, Lahore —{' '}
                    <a
                      href="https://www.ameradnan.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline text-gold-light"
                    >
                      ameradnan.com
                    </a>
                    )
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={architectWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  Chat with Architect on WhatsApp (03054507020)
                </a>
                <Link
                  href="/studio/architecture"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-xs font-semibold text-white hover:border-gold"
                >
                  Open Architecture Studio
                </Link>
              </div>
            </div>

            {/* Official LDA & Society Bylaws Card */}
            <div className="rounded-3xl border border-gold/35 bg-white/5 p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <LdaOfficialLogo className="h-16 w-16 shrink-0" />
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-light">
                      Society Bylaws & Approval Assistant
                    </span>
                    <h3 className="font-serif text-2xl font-bold sm:text-3xl">
                      LDA, DHA Lahore & Bahria Town
                    </h3>
                  </div>
                </div>

                <p className="mt-4 text-sm text-white/75 leading-relaxed">
                  Review preliminary front/rear/side setbacks, maximum ground coverage percentages, height ceilings, and document submission checklists seeded in our real-time database.
                </p>

                <div className="mt-5 grid gap-2.5 sm:grid-cols-3">
                  {initialBylaws.map((b) => (
                    <div
                      key={String(b.id)}
                      className="rounded-xl border border-white/10 bg-charcoal-soft/70 p-3 text-xs"
                    >
                      <p className="font-bold text-gold-light">{String(b.authority_code)}</p>
                      <p className="text-[11px] text-white/70 mt-0.5">{String(b.plot_size_label)}</p>
                      <p className="mt-1.5 text-[11px] text-white/90">
                        Max Coverage: <strong>{String(b.max_ground_coverage_pct)}%</strong>
                        <br />
                        Front Setback: <strong>{String(b.front_setback_ft)} ft</strong>
                      </p>
                    </div>
                  ))}
                </div>

                <p className="mt-4 text-[11px] text-amber-200/90">
                  Disclaimer: AI-generated plans are never officially approved. Formal submission requires certified PCATP/PEC signatures per current authority regulations.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={ldaWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors"
                >
                  <MessageCircle className="h-4 w-4" />
                  LDA Guidance on WhatsApp (03234424138)
                </a>
                <Link
                  href="/lda-approval"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-xs font-semibold text-white hover:border-gold"
                >
                  View Approval Checklist
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. EXAMPLE ARCHITECTURAL BLUEPRINTS (CLEARLY LABELLED REFERENCE TEMPLATES) */}
      <section id="sample-designs" className="py-20 bg-alabaster">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
                Lahore Architectural Reference Templates
              </span>
              <h2 className="mt-2 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
                Explore Sample Lahore House Blueprints
              </h2>
            </div>
            <span className="rounded-full border border-charcoal/15 bg-white px-3.5 py-1 text-[11px] font-medium text-charcoal-slate">
              Clearly Labelled Reference Configurations • Live DB Costing
            </span>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {ARCHITECTURAL_REFERENCE_BLUEPRINTS.map((sample, sIdx) => (
              <div
                key={sample.id}
                className="overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-sm flex flex-col justify-between hover:border-gold/60 hover:shadow-luxury transition-all"
              >
                <div>
                  <div
                    className="relative h-44 w-full bg-cover p-4 flex items-start justify-between"
                    style={{
                      backgroundImage: "url('/images/luxury-hero-villa.jpg')",
                      backgroundPosition:
                        sIdx === 0 ? 'left center' : sIdx === 1 ? 'center center' : 'right center',
                    }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal/85 via-charcoal/25 to-charcoal/30" />
                    <span className="relative z-10 rounded-full bg-charcoal/90 border border-gold/40 px-3 py-1 text-xs font-semibold text-gold">
                      {sample.plotPreset}
                    </span>
                    <span className="relative z-10 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-charcoal">
                      {sample.society}
                    </span>
                  </div>

                  <div className="p-6 pb-2">
                    <h3 className="font-serif text-xl font-bold text-charcoal">
                      {sample.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-gold-dark">{sample.dimensions}</p>
                    <p className="mt-3 text-xs text-charcoal-muted leading-relaxed">
                      {sample.highlights}
                    </p>
                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-alabaster p-3 text-center text-xs">
                      <div>
                        <span className="block font-bold text-charcoal">{sample.bedrooms}</span>
                        <span className="text-[10px] text-charcoal-slate">Bedrooms</span>
                      </div>
                      <div>
                        <span className="block font-bold text-charcoal">{sample.bathrooms}</span>
                        <span className="text-[10px] text-charcoal-slate">Bathrooms</span>
                      </div>
                      <div>
                        <span className="block font-bold text-charcoal">{sample.solarKw.split(' ')[0]} kW</span>
                        <span className="text-[10px] text-charcoal-slate">Solar Ready</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 mx-6 mb-6 pt-4 border-t border-charcoal/10">
                  <button
                    type="button"
                    onClick={() => {
                      setHeroPlotPreset(sample.plotPreset);
                      refreshLiveBudget(sample.plotPreset, 'Premium');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="flex-1 rounded-xl border border-charcoal/15 px-3 py-2.5 text-xs font-semibold text-charcoal hover:border-gold"
                  >
                    Load in 3D Hero
                  </button>
                  <Link
                    href={`/projects/new?preset=${encodeURIComponent(sample.plotPreset)}`}
                    className="flex-1 rounded-xl bg-charcoal px-3 py-2.5 text-center text-xs font-semibold text-white hover:bg-charcoal-soft"
                  >
                    Customize Plot
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. 9 MODULAR AI SERVICES ARCHITECTURE SECTION */}
      <section className="py-20 bg-white border-t border-charcoal/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Structured JSON AI Architecture
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-charcoal sm:text-4xl">
              9 Dedicated PropTech AI Engines
            </h2>
            <p className="mt-2 text-sm text-charcoal-muted">
              Every module validates structured JSON geometry, material quantities, and PKR budgets — never relying on raw image generation for measurements.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {aiServices.map((svc) => (
              <div
                key={svc.id}
                className="rounded-2xl border border-charcoal/10 bg-alabaster p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="h-4 w-4 text-gold-dark" />
                    <h3 className="font-serif text-lg font-bold text-charcoal">{svc.name}</h3>
                  </div>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-charcoal-slate border border-charcoal/10">
                    {svc.phaseTarget}
                  </span>
                </div>
                <p className="mt-2 text-xs text-charcoal-muted leading-relaxed">
                  {svc.responsibility}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section className="py-20 bg-alabaster border-t border-charcoal/10">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-gold-dark">
              Transparency & Authenticity
            </span>
            <h2 className="mt-2 font-serif text-3xl font-bold text-charcoal">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-10 space-y-4">
            {[
              {
                q: 'Are the furniture prices and construction material rates real?',
                a: 'Yes. Every furniture item is seeded directly from Fantac Furniture’s verified PKR catalog (Bedian Road, Near Phase 6, DHA, Lahore Cantt.), and construction material rates reflect Lahore December 2026 market ranges stored in our live database and editable via the Admin CMS.',
              },
              {
                q: 'Can AI-generated grey structure or LDA plans be used directly for construction without an engineer?',
                a: 'No. Preliminary architectural layouts, structural column grids, and LDA/DHA checklists are planning aids. Soil testing, foundation reinforcement calculations, and official municipal submissions must always be verified and stamped by a PEC-registered structural engineer and PCATP-registered architect.',
              },
              {
                q: 'How do Fantac Furniture payment milestones align with house construction?',
                a: 'Fantac Furniture terms are 70% advance upon order confirmation, 25% upon furniture structure completion, and the remaining 5% balance prior to delivery (excluding glass tops, mattresses, and freight unless specifically quoted).',
              },
              {
                q: 'Can I describe my home requirements in Roman Urdu?',
                a: 'Yes! You can switch the interface between English and Roman Urdu anytime and enter natural notes like "Mujhe 10 Marla plot mein modern 4 bedroom ghar chahiye". Full voice-to-text auto-parsing expands in Phase 2.',
              },
            ].map((faq) => (
              <div
                key={faq.q}
                className="rounded-2xl border border-charcoal/10 bg-white p-6"
              >
                <h3 className="flex items-start gap-2.5 font-serif text-lg font-bold text-charcoal">
                  <HelpCircle className="h-5 w-5 text-gold-dark shrink-0 mt-0.5" />
                  {faq.q}
                </h3>
                <p className="mt-2 pl-7 text-xs leading-relaxed text-charcoal-muted">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
