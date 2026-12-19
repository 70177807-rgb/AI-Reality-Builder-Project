'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { formatPKR, formatPKRCompact, PAKISTAN_PLOT_PRESETS } from '@/lib/utils';

export function CostCalculatorClient({
  rates,
}: {
  rates: Array<Record<string, unknown>>;
}) {
  const [plotSize, setPlotSize] = useState('10 Marla');
  const [targetBudgetPkr, setTargetBudgetPkr] = useState(32000000);

  const preset = PAKISTAN_PLOT_PRESETS[plotSize] ?? PAKISTAN_PLOT_PRESETS['10 Marla'];
  const coveredSqft = preset.coveredSqftTwoFloor;

  const findRate = (id: string, fallback: number) => {
    const r = rates.find((item) => item.id === id);
    return r ? Number(r.rate_pkr_default) : fallback;
  };

  const default11Categories = useMemo(() => {
    const cement = findRate('mat-cement-opc', 1590);
    const steel = findRate('mat-steel-g60', 258000);
    const bricks = findRate('mat-bricks-awal', 23000);
    const labour = findRate('mat-labour-contract', 1180);

    return [
      {
        key: 'grey',
        name: '1. Grey Structure (Foundation, RCC, Awal Bricks)',
        amount: Math.round(
          coveredSqft * (cement * 0.42 + (steel / 1000) * 4.2 + (bricks / 1000) * 36 + 460)
        ),
      },
      {
        key: 'finishing',
        name: '2. Architectural Finishing & False Ceilings',
        amount: Math.round(coveredSqft * 890),
      },
      {
        key: 'electrical',
        name: '3. Electrical Work (Copper Cables & DBs)',
        amount: Math.round(coveredSqft * findRate('mat-electrical-copper', 620)),
      },
      {
        key: 'plumbing',
        name: '4. Plumbing & Sanitary Rough-In (PPRC/UPVC)',
        amount: Math.round(coveredSqft * findRate('mat-plumbing-pprc', 540)),
      },
      {
        key: 'paint',
        name: '5. Interior Emulsion & Exterior WeatherShield',
        amount: Math.round(coveredSqft * findRate('mat-paint-emulsion', 380)),
      },
      {
        key: 'flooring',
        name: '6. Porcelain Tiles & Marble Base (Rs. 1,500/sqft ref)',
        amount: Math.round(coveredSqft * findRate('mat-flooring-porcelain', 1150)),
      },
      {
        key: 'doors',
        name: '7. Solid Wood Doors & Anodized Aluminium Windows',
        amount: Math.round(coveredSqft * findRate('mat-doors-windows', 980)),
      },
      {
        key: 'furniture',
        name: '8. Fantac Furniture Allocation (Bedsets, Sofas, Dining)',
        amount: Math.round(preset.marla * 330000),
      },
      {
        key: 'decoration',
        name: '9. Wall Treatments, Murals & Lighting Accessories',
        amount: Math.round(preset.marla * 75000),
      },
      {
        key: 'landscaping',
        name: '10. Front Lawn, Driveway Pavers & Exterior Planters',
        amount: Math.round(preset.marla * 45000),
      },
      {
        key: 'labour',
        name: '11. Civil & Finishing Skilled Supervision Labour',
        amount: Math.round(coveredSqft * labour),
      },
    ];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plotSize, coveredSqft, rates]);

  const [overrides, setOverrides] = useState<Record<string, number>>({});

  const rows = default11Categories.map((c) => ({
    ...c,
    finalAmount: overrides[c.key] !== undefined ? overrides[c.key] : c.amount,
  }));

  const grandTotal = rows.reduce((sum, r) => sum + r.finalAmount, 0);
  const remaining = targetBudgetPkr - grandTotal;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-charcoal/10 bg-white p-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
            Select Plot Size
          </label>
          <select
            value={plotSize}
            onChange={(e) => {
              setPlotSize(e.target.value);
              setOverrides({});
            }}
            className="input-luxury mt-2"
          >
            {Object.keys(PAKISTAN_PLOT_PRESETS).map((k) => (
              <option key={k} value={k}>
                {k} ({PAKISTAN_PLOT_PRESETS[k].coveredSqftTwoFloor.toLocaleString()} sq.ft. covered)
              </option>
            ))}
          </select>
        </div>

        <div className="rounded-2xl border border-charcoal/10 bg-white p-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
            Your Target Budget (PKR)
          </label>
          <input
            type="number"
            step={500000}
            value={targetBudgetPkr}
            onChange={(e) => setTargetBudgetPkr(Number(e.target.value))}
            className="input-luxury mt-2 font-bold"
          />
        </div>

        <div
          className={`rounded-2xl border p-5 ${
            remaining < 0
              ? 'border-red-300 bg-red-50 text-red-900'
              : 'border-emerald-300 bg-emerald-50 text-emerald-950'
          }`}
        >
          <span className="text-xs font-semibold uppercase tracking-wider block">
            {remaining < 0 ? 'Budget Exceeded Warning' : 'Budget Remaining'}
          </span>
          <p className="mt-1 font-serif text-2xl font-bold">
            {remaining < 0
              ? `- ${formatPKRCompact(Math.abs(remaining))}`
              : formatPKRCompact(remaining)}
          </p>
          <p className="mt-1 text-xs">
            Est. Total: <strong>{formatPKRCompact(grandTotal)}</strong> (~
            {formatPKR(Math.round(grandTotal / coveredSqft))}/sq.ft.)
          </p>
        </div>
      </div>

      {remaining < 0 && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
          <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0" />
          <div>
            <p className="font-bold">Cost Optimization Advisory</p>
            <p className="mt-0.5">
              Your 11-category estimate exceeds your target budget by {formatPKR(Math.abs(remaining))}. Consider switching porcelain/marble flooring tiers, phasing first-floor furniture purchases, or manually adjusting individual category allowances below.
            </p>
          </div>
        </div>
      )}

      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              11-Category PKR Cost Breakdown (Manual Override Enabled)
            </h2>
            <p className="text-xs text-charcoal-slate">
              Calculated from live Lahore SQL material rates • Modify any category value manually
            </p>
          </div>
          {Object.keys(overrides).length > 0 && (
            <button
              type="button"
              onClick={() => setOverrides({})}
              className="inline-flex items-center gap-1.5 rounded-xl border border-charcoal/15 px-3 py-1.5 text-xs font-semibold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Overrides
            </button>
          )}
        </div>

        <div className="divide-y divide-charcoal/10">
          {rows.map((r) => (
            <div
              key={r.key}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-xs"
            >
              <div>
                <p className="font-semibold text-charcoal">{r.name}</p>
                <p className="text-[11px] text-charcoal-slate">
                  ~{formatPKR(Math.round(r.finalAmount / coveredSqft))} per covered sq.ft.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="number"
                  step={50000}
                  value={r.finalAmount}
                  onChange={(e) =>
                    setOverrides((prev) => ({
                      ...prev,
                      [r.key]: Number(e.target.value),
                    }))
                  }
                  className="w-44 rounded-xl border border-charcoal/20 px-3 py-2 text-right font-bold text-charcoal"
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
