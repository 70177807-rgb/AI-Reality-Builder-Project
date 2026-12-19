'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Box,
  Building2,
  Compass,
  FolderKanban,
  MapPin,
  MessageCircle,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  Wallet,
} from 'lucide-react';
import { buildWhatsAppLink, formatPKR, formatPKRCompact } from '@/lib/utils';
import { useApp } from '@/components/providers/AppProvider';

const LivePlotMap = dynamic(() => import('@/components/map/LivePlotMap'), {
  ssr: false,
});

export interface ProjectRow {
  id: string;
  title: string;
  status: string;
  city: string;
  society_area: string | null;
  plot_size_label: string;
  total_area_sqft: number;
  architectural_style: string;
  budget_tier: string;
  total_budget_pkr: number;
  estimated_cost_pkr: number;
  bedrooms?: number;
  bathrooms?: number;
  orientation?: string;
  roman_urdu_input?: string | null;
  updated_at: string;
}

export function DashboardClient({
  userName,
  initialProjects,
  ratesCount,
  productsCount,
  fantacWhatsapp,
}: {
  userName: string;
  initialProjects: ProjectRow[];
  ratesCount: number;
  productsCount: number;
  fantacWhatsapp: string | null;
}) {
  const router = useRouter();
  const { t } = useApp();
  const [projects, setProjects] = useState<ProjectRow[]>(initialProjects);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [showDirectoryMap, setShowDirectoryMap] = useState(false);
  const [dashLat, setDashLat] = useState(31.4739);
  const [dashLng, setDashLng] = useState(74.4485);

  // Quick Create Modal / Inline Drawer
  const [quickOpen, setQuickOpen] = useState(initialProjects.length === 0);
  const [title, setTitle] = useState('DHA Phase 6 Contemporary Villa');
  const [societyArea, setSocietyArea] = useState('DHA Phase 6, Lahore');
  const [plotSizeLabel, setPlotSizeLabel] = useState('10 Marla');
  const [architecturalStyle, setArchitecturalStyle] = useState('Modern');
  const [budgetTier, setBudgetTier] = useState<'Economy' | 'Standard' | 'Premium' | 'Luxury'>('Premium');
  const [bedrooms, setBedrooms] = useState(4);
  const [bathrooms, setBathrooms] = useState(5);
  const [romanNotes, setRomanNotes] = useState('');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleQuickCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          city: 'Lahore',
          societyArea,
          plotSizeLabel,
          architecturalStyle,
          budgetTier,
          bedrooms,
          bathrooms,
          romanUrduOrNotes: romanNotes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not create project.');
      } else {
        const listRes = await fetch('/api/projects');
        const listData = await listRes.json();
        if (listData.projects) setProjects(listData.projects);
        setQuickOpen(false);
        router.refresh();
      }
    } catch {
      setError('Network error while saving project.');
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/projects?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
      }
    } finally {
      setDeletingId(null);
    }
  }

  const totalPortfolioPkr = projects.reduce(
    (acc, p) => acc + Number(p.total_budget_pkr || 0),
    0
  );

  return (
    <div className="space-y-8">
      {/* Top Welcome & KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-slate">
              {t('Saved Projects', 'Mehfooz Projects')}
            </span>
            <FolderKanban className="h-4 w-4 text-gold-dark" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
            {projects.length}
          </p>
          <p className="mt-1 text-xs text-charcoal-slate">
            Private client workspace for {userName}
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-slate">
              {t('Planned PKR Portfolio', 'Kul PKR Budget')}
            </span>
            <Wallet className="h-4 w-4 text-gold-dark" />
          </div>
          <p className="mt-2 font-serif text-2xl font-bold text-charcoal">
            {projects.length > 0 ? formatPKRCompact(totalPortfolioPkr) : 'PKR 0'}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-medium">
            Synced with {ratesCount} Lahore DB Material Rates
          </p>
        </div>

        <div className="rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-charcoal-slate">
              Fantac Furniture Catalog
            </span>
            <ShoppingBag className="h-4 w-4 text-gold-dark" />
          </div>
          <p className="mt-2 font-serif text-3xl font-bold text-charcoal">
            {productsCount} SKUs
          </p>
          <p className="mt-1 text-xs text-charcoal-slate">
            {fantacWhatsapp
              ? 'Miss Sumbal Live WhatsApp Connected'
              : 'Miss Sumbal WhatsApp: Admin-Editable Field'}
          </p>
        </div>

        <div className="rounded-2xl border border-gold/40 bg-charcoal p-5 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-light">
              Direct Partner Desks
            </span>
            <MessageCircle className="h-4 w-4 text-gold" />
          </div>
          <div className="mt-3 space-y-1.5 text-xs">
            <a
              href="https://wa.me/923054507020?text=Assalam-o-Alaikum%2C%20connecting%20from%20my%20AI%20Reality%20Builder%20dashboard."
              target="_blank"
              rel="noopener noreferrer"
              className="block text-emerald-300 hover:underline"
            >
              • Architect WhatsApp: 03054507020
            </a>
            <a
              href="https://wa.me/923234424138?text=Assalam-o-Alaikum%2C%20inquiring%20regarding%20LDA%20building%20approval%20from%20AI%20Reality%20Builder."
              target="_blank"
              rel="noopener noreferrer"
              className="block text-emerald-300 hover:underline"
            >
              • LDA Desk WhatsApp: 03234424138
            </a>
          </div>
        </div>
      </div>

      {/* Live Lahore Plot, Vendor & Architect Directory Map on Dashboard */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-xl font-bold text-charcoal flex items-center gap-2">
              <Compass className="h-5 w-5 text-gold-dark" />
              Live Lahore Plot & Verified Partner Directory Map
            </h2>
            <p className="text-xs text-charcoal-slate">
              View live pins & distances for Fantac Furniture (Bedian Rd DHA Phase 6), Lead Architect (03054507020), Amer Adnan Associates, and LDA (03234424138).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDirectoryMap(!showDirectoryMap)}
            className="btn-luxury-outline !py-2 !px-4 !text-xs"
          >
            {showDirectoryMap ? 'Hide Live Map' : 'Open Live Lahore Map'}
          </button>
        </div>

        {showDirectoryMap && (
          <div className="mt-5 border-t border-charcoal/10 pt-5">
            <LivePlotMap
              latitude={dashLat}
              longitude={dashLng}
              widthFt={35}
              lengthFt={65}
              orientation="North"
              societyArea="DHA Phase 6, Lahore"
              onLocationChange={(loc) => {
                setDashLat(loc.latitude);
                setDashLng(loc.longitude);
              }}
            />
          </div>
        )}
      </div>

      {/* Quick Create Project Collapsible Card */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              {t('Initialize a New Home Project', 'Naya Ghar Project Shuru Karein')}
            </h2>
            <p className="text-xs text-charcoal-slate">
              Stores plot dimensions, room counts, Roman Urdu notes, and live DB PKR cost allocations directly in your relational database.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setQuickOpen(!quickOpen)}
            className="btn-luxury-primary !py-2.5 !px-5 !text-xs"
          >
            <Plus className="h-4 w-4 text-gold" />
            {quickOpen ? 'Close Form' : 'Create Project'}
          </button>
        </div>

        {quickOpen && (
          <form onSubmit={handleQuickCreate} className="mt-6 border-t border-charcoal/10 pt-6 space-y-4">
            {error && (
              <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                  Project Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="input-luxury"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                  Society / Location (Lahore)
                </label>
                <input
                  type="text"
                  required
                  value={societyArea}
                  onChange={(e) => setSocietyArea(e.target.value)}
                  placeholder="DHA Phase 6, Bahria Town, Gulberg..."
                  className="input-luxury"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                  Plot Size
                </label>
                <select
                  value={plotSizeLabel}
                  onChange={(e) => setPlotSizeLabel(e.target.value)}
                  className="input-luxury"
                >
                  <option value="3 Marla">3 Marla (22.5 × 30 ft)</option>
                  <option value="5 Marla">5 Marla (25 × 45 ft)</option>
                  <option value="7 Marla">7 Marla (30 × 52.5 ft)</option>
                  <option value="10 Marla">10 Marla (35 × 65 ft)</option>
                  <option value="1 Kanal">1 Kanal (50 × 90 ft)</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                  Architectural Style
                </label>
                <select
                  value={architecturalStyle}
                  onChange={(e) => setArchitecturalStyle(e.target.value)}
                  className="input-luxury"
                >
                  <option value="Modern">Modern</option>
                  <option value="Contemporary">Contemporary</option>
                  <option value="Minimalist">Minimalist</option>
                  <option value="Traditional Pakistani">Traditional Pakistani</option>
                  <option value="Mediterranean">Mediterranean</option>
                  <option value="Spanish">Spanish</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                  PKR Budget Tier
                </label>
                <select
                  value={budgetTier}
                  onChange={(e) =>
                    setBudgetTier(
                      e.target.value as 'Economy' | 'Standard' | 'Premium' | 'Luxury'
                    )
                  }
                  className="input-luxury"
                >
                  <option value="Economy">Economy</option>
                  <option value="Standard">Standard</option>
                  <option value="Premium">Premium</option>
                  <option value="Luxury">Luxury</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={bedrooms}
                    onChange={(e) => setBedrooms(Number(e.target.value))}
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={14}
                    value={bathrooms}
                    onChange={(e) => setBathrooms(Number(e.target.value))}
                    className="input-luxury"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                English or Roman Urdu Notes (Optional)
              </label>
              <input
                type="text"
                value={romanNotes}
                onChange={(e) => setRomanNotes(e.target.value)}
                placeholder='e.g. "Mujhe airy TV lounge, double kitchen aur rooftop solar chahiye"'
                className="input-luxury"
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="submit"
                disabled={creating}
                className="btn-luxury-gold !py-2.5 !px-6 !text-xs"
              >
                <Sparkles className="h-4 w-4" />
                {creating ? 'Calculating PKR Budget & Saving...' : 'Save Project to Database'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Saved Projects List */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl font-bold text-charcoal">
            Your Active Architectural Projects
          </h2>
          <Link
            href="/studio/3d-viewer"
            className="text-xs font-semibold text-gold-dark hover:underline inline-flex items-center gap-1"
          >
            Open Interactive 3D Viewer <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-charcoal/20 bg-white p-12 text-center">
            <Building2 className="mx-auto h-10 w-10 text-gold-dark" />
            <h3 className="mt-3 font-serif text-xl font-bold text-charcoal">
              No Saved Projects Yet
            </h3>
            <p className="mt-1 text-xs text-charcoal-slate max-w-md mx-auto">
              Use the project form above or launch the Guided Plot Wizard to save your first Lahore plot configuration and live PKR budget breakdown.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {projects.map((proj) => {
              const waArchitect =
                buildWhatsAppLink(
                  '923054507020',
                  `Assalam-o-Alaikum, sharing my AI Reality Builder project "${proj.title}" (${proj.plot_size_label} in ${
                    proj.society_area || proj.city
                  }, ${proj.architectural_style} style, ${proj.bedrooms || 4} Bed, Est. Budget ${formatPKR(
                    proj.total_budget_pkr
                  )}). Please advise on detailed architectural drawings.`
                ) || 'https://wa.me/923054507020';

              return (
                <div
                  key={proj.id}
                  className="rounded-3xl border border-charcoal/10 bg-white p-6 shadow-sm flex flex-col justify-between hover:border-gold/50 transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-charcoal px-3 py-1 text-[11px] font-semibold text-gold">
                        {proj.plot_size_label} • {proj.budget_tier}
                      </span>
                      <button
                        type="button"
                        disabled={deletingId === proj.id}
                        onClick={() => handleDelete(proj.id)}
                        className="rounded-lg p-1.5 text-charcoal-slate hover:bg-red-50 hover:text-red-600"
                        title="Delete Project"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <h3 className="mt-3 font-serif text-xl font-bold text-charcoal">
                      {proj.title}
                    </h3>
                    <p className="mt-1 flex items-center gap-1 text-xs text-charcoal-slate">
                      <MapPin className="h-3.5 w-3.5 text-gold-dark" />
                      {proj.society_area || proj.city} • {Math.round(proj.total_area_sqft).toLocaleString()} sq.ft. plot
                    </p>

                    <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-alabaster p-3 text-xs">
                      <div>
                        <span className="block text-[10px] text-charcoal-slate">Style</span>
                        <span className="font-semibold text-charcoal">{proj.architectural_style}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-charcoal-slate">Layout</span>
                        <span className="font-semibold text-charcoal">
                          {proj.bedrooms || 4} Bed / {proj.bathrooms || 5} Bath
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-charcoal-slate">Live Estimate</span>
                        <span className="font-bold text-charcoal">
                          {formatPKRCompact(proj.total_budget_pkr)}
                        </span>
                      </div>
                    </div>

                    {proj.roman_urdu_input && (
                      <p className="mt-3 rounded-xl bg-ivory px-3 py-2 text-[11px] italic text-charcoal-muted">
                        “{proj.roman_urdu_input}”
                      </p>
                    )}
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-charcoal/10 pt-4">
                    <Link
                      href={`/studio/3d-viewer?plot=${encodeURIComponent(proj.plot_size_label)}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-charcoal px-3 py-2.5 text-xs font-semibold text-white hover:bg-charcoal-soft"
                    >
                      <Box className="h-3.5 w-3.5 text-gold" />
                      Open 3D View
                    </Link>
                    <a
                      href={waArchitect}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      Send to Architect
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
