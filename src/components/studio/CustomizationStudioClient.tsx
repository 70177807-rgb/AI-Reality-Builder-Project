'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  GitCompare,
  History,
  Redo2,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Undo2,
} from 'lucide-react';
import {
  applyNaturalLanguageCustomization,
  type CustomizationSnapshot,
} from '@/lib/ai/pure-engines';
import { formatPKR, formatPKRCompact } from '@/lib/utils';

const LuxuryVilla3D = dynamic(() => import('@/components/three/LuxuryVilla3D'), {
  ssr: false,
});

const SAMPLE_AI_COMMANDS = [
  'Change my living room sofa to a cheaper curve sofa',
  'Make my kitchen more luxurious',
  'Change bedroom wall colours to olive sage',
  'Replace floor tiles with warm oak wood',
  'Add another wardrobe',
  'Change the exterior design to Spanish',
  'Reduce the overall construction cost',
];

const DEFAULT_SNAPSHOT: CustomizationSnapshot = {
  style: 'Modern',
  wallColorHex: '#F5F2EB',
  wallColorName: 'Signature Alabaster Ivory',
  floorFinish: 'travertine-marble',
  sofaSku: 'FNT-SOF-001',
  sofaName: 'Fantac Living Room L-Shape Curve Sofa',
  sofaPricePkr: 875000,
  diningSku: 'FNT-TBL-001',
  diningName: 'Fantac Dining Table + 8 Chairs',
  diningPricePkr: 1450000,
  masterBedSku: 'FNT-BED-005',
  masterBedName: 'Fantac Master Bedroom Bedset',
  masterBedPricePkr: 770000,
  extraWardrobes: 0,
  kitchenLuxuryUpgrade: false,
  furnitureRotationDeg: 0,
  furnitureScale: 1,
  showSolar: true,
  estimatedTotalPkr: 36500000,
};

interface HistoryEntry {
  command: string;
  aiSummary: string;
  snapshot: CustomizationSnapshot;
  previousCostPkr: number;
  newCostPkr: number;
  timestamp: string;
}

export function CustomizationStudioClient({
  userProjects,
}: {
  userProjects: Array<Record<string, unknown>>;
}) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    userProjects[0] ? String(userProjects[0].id) : ''
  );
  const [commandInput, setCommandInput] = useState('');
  const [cutaway3D, setCutaway3D] = useState(true);

  // Undo / Redo Stack
  const [historyStack, setHistoryStack] = useState<HistoryEntry[]>([
    {
      command: 'Baseline v1',
      aiSummary: 'Initial architectural & Fantac furniture baseline loaded',
      snapshot: DEFAULT_SNAPSHOT,
      previousCostPkr: DEFAULT_SNAPSHOT.estimatedTotalPkr,
      newCostPkr: DEFAULT_SNAPSHOT.estimatedTotalPkr,
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);
  const [pointer, setPointer] = useState<number>(0);

  // Persistent Saved SQL Design Versions
  const [dbVersions, setDbVersions] = useState<Array<Record<string, unknown>>>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [savingVersion, setSavingVersion] = useState(false);

  const currentEntry = historyStack[pointer] || historyStack[0];
  const snap = currentEntry.snapshot;

  async function loadSavedSqlVersions(projId: string) {
    if (!projId) return;
    const res = await fetch(`/api/projects/${encodeURIComponent(projId)}`);
    if (res.ok) {
      const data = await res.json();
      setDbVersions(data.designVersions || []);
      if (Array.isArray(data.designVersions) && data.designVersions.length > 0) {
        try {
          const latest = JSON.parse(String(data.designVersions[0].snapshot_json));
          setHistoryStack([
            {
              command: String(data.designVersions[0].change_command),
              aiSummary: 'Loaded latest saved SQL design version',
              snapshot: latest,
              previousCostPkr: Number(data.designVersions[0].previous_cost_pkr),
              newCostPkr: Number(data.designVersions[0].new_cost_pkr),
              timestamp: String(data.designVersions[0].created_at).slice(11, 19),
            },
          ]);
          setPointer(0);
        } catch {
          // Keep default baseline
        }
      }
    }
  }

  useEffect(() => {
    if (selectedProjectId) {
      loadSavedSqlVersions(selectedProjectId);
    }
  }, [selectedProjectId]);

  function handleApplyCommand(rawCmd?: string) {
    const cmd = (rawCmd ?? commandInput).trim();
    if (!cmd) return;

    const { nextSnapshot, aiSummary } = applyNaturalLanguageCustomization(cmd, snap);
    const entry: HistoryEntry = {
      command: cmd,
      aiSummary,
      snapshot: nextSnapshot,
      previousCostPkr: snap.estimatedTotalPkr,
      newCostPkr: nextSnapshot.estimatedTotalPkr,
      timestamp: new Date().toLocaleTimeString(),
    };

    const truncated = historyStack.slice(0, pointer + 1);
    setHistoryStack([...truncated, entry]);
    setPointer(truncated.length);
    setCommandInput('');
  }

  async function handleSaveVersionToSql() {
    if (!selectedProjectId) return;
    setSavingVersion(true);
    try {
      const res = await fetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          section: 'ai_customize',
          command: `${currentEntry.command} (${currentEntry.aiSummary})`,
          directSnapshot: snap,
        }),
      });
      if (res.ok) {
        await loadSavedSqlVersions(selectedProjectId);
      }
    } finally {
      setSavingVersion(false);
    }
  }

  function handleRestoreSavedSqlVersion(ver: Record<string, unknown>) {
    try {
      const restored = JSON.parse(String(ver.snapshot_json)) as CustomizationSnapshot;
      const entry: HistoryEntry = {
        command: `Restored Version #${String(ver.version_number)}`,
        aiSummary: String(ver.change_command),
        snapshot: restored,
        previousCostPkr: snap.estimatedTotalPkr,
        newCostPkr: restored.estimatedTotalPkr,
        timestamp: new Date().toLocaleTimeString(),
      };
      setHistoryStack((prev) => [...prev.slice(0, pointer + 1), entry]);
      setPointer((p) => p + 1);
    } catch {
      // Ignore malformed JSON
    }
  }

  const baselineCost = historyStack[0].snapshot.estimatedTotalPkr;
  const cumulativeDelta = snap.estimatedTotalPkr - baselineCost;

  return (
    <div className="space-y-6">
      {/* Top Toolbar: Project Selector, Undo, Redo, Save Version, Compare Designs */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {userProjects.length > 0 && (
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="input-luxury !w-auto font-semibold"
            >
              {userProjects.map((p) => (
                <option key={String(p.id)} value={String(p.id)}>
                  {String(p.title)}
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            disabled={pointer <= 0}
            onClick={() => setPointer((p) => Math.max(0, p - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-charcoal/15 px-3.5 py-2 text-xs font-semibold text-charcoal disabled:opacity-40 hover:border-gold"
          >
            <Undo2 className="h-3.5 w-3.5" />
            Undo
          </button>

          <button
            type="button"
            disabled={pointer >= historyStack.length - 1}
            onClick={() => setPointer((p) => Math.min(historyStack.length - 1, p + 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-charcoal/15 px-3.5 py-2 text-xs font-semibold text-charcoal disabled:opacity-40 hover:border-gold"
          >
            <Redo2 className="h-3.5 w-3.5" />
            Redo
          </button>

          {selectedProjectId && (
            <button
              type="button"
              disabled={savingVersion}
              onClick={handleSaveVersionToSql}
              className="inline-flex items-center gap-1.5 rounded-xl bg-charcoal px-4 py-2 text-xs font-semibold text-gold hover:bg-charcoal-soft"
            >
              <Save className="h-3.5 w-3.5" />
              {savingVersion ? 'Saving...' : 'Save Version to SQL'}
            </button>
          )}

          <button
            type="button"
            onClick={() => setCompareOpen(!compareOpen)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gold/50 bg-gold/15 px-3.5 py-2 text-xs font-semibold text-charcoal hover:bg-gold/25"
          >
            <GitCompare className="h-3.5 w-3.5 text-gold-dark" />
            {compareOpen ? 'Hide Comparison' : 'Compare Designs'}
          </button>
        </div>

        <div className="text-right">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
            Live Recalculated Budget
          </span>
          <div className="flex items-center gap-2">
            <span className="font-serif text-2xl font-bold text-charcoal">
              {formatPKRCompact(snap.estimatedTotalPkr)}
            </span>
            {cumulativeDelta !== 0 && (
              <span
                className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                  cumulativeDelta < 0
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {cumulativeDelta < 0 ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <TrendingUp className="h-3 w-3" />
                )}
                {cumulativeDelta > 0 ? '+' : ''}
                {formatPKRCompact(cumulativeDelta)}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Side-by-Side Baseline vs Current Design Comparison Drawer */}
      {compareOpen && (
        <div className="grid gap-4 md:grid-cols-2 rounded-3xl border border-gold bg-white p-6 shadow-luxury text-xs">
          <div className="rounded-2xl bg-alabaster p-4 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-slate">
              Baseline Design (Version 1)
            </span>
            <p className="font-serif text-xl font-bold text-charcoal">
              {formatPKR(historyStack[0].snapshot.estimatedTotalPkr)}
            </p>
            <p>Style: <strong>{historyStack[0].snapshot.style}</strong></p>
            <p>Sofa: <strong>{historyStack[0].snapshot.sofaName}</strong></p>
            <p>Walls: <strong>{historyStack[0].snapshot.wallColorName}</strong></p>
            <p>Flooring: <strong>{historyStack[0].snapshot.floorFinish}</strong></p>
          </div>

          <div className="rounded-2xl bg-charcoal text-white p-4 space-y-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-gold-light">
              Active Customized Design (Step #{pointer + 1})
            </span>
            <p className="font-serif text-xl font-bold text-gold">
              {formatPKR(snap.estimatedTotalPkr)}
            </p>
            <p>Style: <strong>{snap.style}</strong></p>
            <p>Sofa: <strong>{snap.sofaName} ({formatPKR(snap.sofaPricePkr)})</strong></p>
            <p>Walls: <strong>{snap.wallColorName}</strong></p>
            <p>Flooring: <strong>{snap.floorFinish} • +{snap.extraWardrobes} Extra Wardrobes</strong></p>
          </div>
        </div>
      )}

      {/* Main Split View: Live 3D Preview + Natural Language AI Customization Chat */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Live React Three Fiber 3D Preview Reflecting Customizations */}
        <div className="lg:col-span-7 rounded-3xl border border-charcoal/15 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif text-xl font-bold text-charcoal">
                Live 3D Architectural & Interior Preview ({snap.style})
              </h2>
              <p className="text-xs text-charcoal-slate">
                Walls: {snap.wallColorName} • Sofa: {snap.sofaName} • Floor: {snap.floorFinish}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCutaway3D(!cutaway3D)}
              className="rounded-full bg-charcoal px-3.5 py-1.5 text-xs font-semibold text-gold"
            >
              {cutaway3D ? 'Show Full Exterior Roof' : 'Open Interior Cutaway'}
            </button>
          </div>

          <LuxuryVilla3D
            viewMode="furnished"
            lightingMode="day"
            cutaway={cutaway3D}
            showSolar={snap.showSolar}
            wallColorHex={snap.wallColorHex}
            floorFinish={snap.floorFinish}
            sofaVariant={
              snap.sofaSku === 'FNT-SOF-003'
                ? 'compact-curve'
                : snap.sofaSku === 'FNT-SOF-009'
                ? 'theatre-3pc'
                : 'l-curve'
            }
            extraWardrobes={snap.extraWardrobes}
            autoRotate={false}
            className="h-[470px] w-full"
          />
        </div>

        {/* Right: AI Customization Command Prompt + Budget Change History */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-gold-dark" />
              <h3 className="font-serif text-xl font-bold text-charcoal">
                AI Customization Command Prompt
              </h3>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={commandInput}
                onChange={(e) => setCommandInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleApplyCommand();
                }}
                placeholder='e.g. "Change my living room sofa" or "Reduce overall cost"'
                className="input-luxury"
              />
              <button
                type="button"
                onClick={() => handleApplyCommand()}
                className="rounded-xl bg-charcoal px-4 text-gold hover:bg-charcoal-soft shrink-0"
              >
                <Send className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_AI_COMMANDS.map((cmd) => (
                <button
                  key={cmd}
                  type="button"
                  onClick={() => handleApplyCommand(cmd)}
                  className="rounded-full border border-charcoal/10 bg-alabaster px-3 py-1 text-[11px] font-medium text-charcoal hover:border-gold"
                >
                  {cmd}
                </button>
              ))}
            </div>
          </div>

          {/* PKR Budget Change History Ledger */}
          <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-charcoal flex items-center gap-2">
                <History className="h-4 w-4 text-gold-dark" />
                Budget Change History ({historyStack.length})
              </h3>
            </div>

            <div className="space-y-2 max-h-60 overflow-y-auto pr-1 text-xs">
              {historyStack.map((item, idx) => {
                const delta = item.newCostPkr - item.previousCostPkr;
                const isCurrent = idx === pointer;
                return (
                  <div
                    key={`${item.timestamp}-${idx}`}
                    onClick={() => setPointer(idx)}
                    className={`rounded-2xl border p-3 cursor-pointer transition-all ${
                      isCurrent
                        ? 'border-gold bg-ivory'
                        : 'border-charcoal/10 bg-alabaster opacity-80 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-charcoal">
                        #{idx + 1} • {item.command}
                      </span>
                      <span
                        className={`font-bold ${
                          delta < 0
                            ? 'text-emerald-700'
                            : delta > 0
                            ? 'text-amber-800'
                            : 'text-charcoal-slate'
                        }`}
                      >
                        {delta === 0
                          ? formatPKRCompact(item.newCostPkr)
                          : `${delta > 0 ? '+' : ''}${formatPKRCompact(delta)}`}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-charcoal-muted">
                      {item.aiSummary}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Saved SQL Versions Restore List */}
            {dbVersions.length > 0 && (
              <div className="pt-3 border-t border-charcoal/10 space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-slate">
                  Saved SQL Versions (`design_versions`)
                </p>
                {dbVersions.slice(0, 4).map((v) => (
                  <div
                    key={String(v.id)}
                    className="flex items-center justify-between rounded-xl bg-alabaster px-3 py-2 text-xs"
                  >
                    <span className="truncate pr-2 font-medium text-charcoal">
                      v{String(v.version_number)} — {formatPKRCompact(Number(v.new_cost_pkr))}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRestoreSavedSqlVersion(v)}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-dark hover:underline shrink-0"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
