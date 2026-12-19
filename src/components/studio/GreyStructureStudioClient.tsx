'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  CalendarClock,
  HardHat,
  Layers,
  ShieldAlert,
  SunMedium,
  Zap,
} from 'lucide-react';
import {
  computeBudgetFromRatesList,
  computeGreyStructureAndCashflowFromRates,
} from '@/lib/ai/pure-engines';
import { formatPKR, formatPKRCompact, PAKISTAN_PLOT_PRESETS } from '@/lib/utils';

const LuxuryVilla3D = dynamic(() => import('@/components/three/LuxuryVilla3D'), {
  ssr: false,
});

export function GreyStructureStudioClient({
  userProjects,
  rates,
  initialReport,
}: {
  userProjects: Array<Record<string, unknown>>;
  rates: Array<Record<string, unknown>>;
  initialReport: ReturnType<typeof computeGreyStructureAndCashflowFromRates>;
}) {
  const firstProj = userProjects[0];
  const [plotLabel, setPlotLabel] = useState<string>(
    firstProj ? String(firstProj.plot_size_label || '10 Marla') : '10 Marla'
  );
  const [includeBasement, setIncludeBasement] = useState(false);
  const [previewSolar3D, setPreviewSolar3D] = useState(false);

  const preset =
    PAKISTAN_PLOT_PRESETS[plotLabel] ?? PAKISTAN_PLOT_PRESETS['10 Marla'];

  const report = useMemo(() => {
    if (plotLabel === '10 Marla' && !includeBasement && !firstProj) {
      return initialReport;
    }
    const alloc = computeBudgetFromRatesList(
      rates,
      plotLabel === 'Custom' ? '10 Marla' : plotLabel,
      'Premium'
    );
    return computeGreyStructureAndCashflowFromRates(rates, {
      coveredSqft:
        preset.coveredSqftTwoFloor +
        (includeBasement ? Math.round(preset.areaSqft * 0.6) : 0),
      plotWidthFt: preset.widthFt,
      plotLengthFt: preset.lengthFt,
      includeBasement,
      finishingAndInteriorPkr: alloc.finishingPkr + alloc.interiorDesignPkr,
      fantacFurnitureTotalPkr: alloc.furniturePkr,
    });
  }, [plotLabel, includeBasement, preset, initialReport, firstProj, rates]);

  const totalCashflowPkr = report.cashflowSchedule.reduce(
    (sum, m) => sum + m.monthlyTotalPkr,
    0
  );

  return (
    <div className="space-y-6">
      {/* MANDATORY PEC STRUCTURAL ENGINEERING VERIFICATION BANNER */}
      <div className="flex items-start gap-3.5 rounded-3xl border-2 border-amber-400 bg-amber-50 p-5 text-xs text-amber-950 shadow-sm">
        <ShieldAlert className="h-6 w-6 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="text-sm font-bold">
            Mandatory PEC Structural Engineer Verification Required Before Construction
          </p>
          <p className="mt-1 leading-relaxed">{report.disclaimer}</p>
        </div>
      </div>

      {/* Plot Scale & Basement Controls */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-charcoal-slate mr-1">
            Plot Scale:
          </span>
          {Object.keys(PAKISTAN_PLOT_PRESETS).map((sz) => (
            <button
              key={sz}
              type="button"
              onClick={() => setPlotLabel(sz)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold ${
                plotLabel === sz
                  ? 'bg-charcoal text-gold'
                  : 'bg-alabaster text-charcoal border border-charcoal/10 hover:border-gold'
              }`}
            >
              {sz}
            </button>
          ))}
          <label className="ml-2 inline-flex items-center gap-2 rounded-xl border border-charcoal/15 bg-alabaster px-3.5 py-1.5 text-xs font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={includeBasement}
              onChange={(e) => setIncludeBasement(e.target.checked)}
              className="accent-charcoal"
            />
            Include RCC Basement
          </label>
        </div>

        <div className="text-right">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
            Preliminary Grey Structure Total
          </span>
          <span className="font-serif text-2xl font-bold text-charcoal">
            {formatPKRCompact(report.totalGreyCostPkr)}
          </span>
        </div>
      </div>

      {/* Structural Grid SVG + 3D Grey Structure / Solar Preview */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-3xl border border-charcoal/15 bg-white p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
                Conceptual Structural Framing
              </span>
              <h2 className="font-serif text-xl font-bold text-charcoal">
                RCC Column & Plinth Beam Grid
              </h2>
            </div>
            <HardHat className="h-5 w-5 text-gold-dark" />
          </div>

          <div className="rounded-2xl border border-charcoal/15 bg-[#FBF9F4] p-4 flex justify-center">
            <svg viewBox="0 0 260 340" className="max-h-72 w-auto">
              {/* Outer Plot */}
              <rect
                x="25"
                y="20"
                width="210"
                height="300"
                fill="#FFFFFF"
                stroke="#94A3B8"
                strokeDasharray="4 4"
              />
              {/* Structural Beam Axes */}
              {[45, 130, 215].map((cx) => (
                <line
                  key={`vx-${cx}`}
                  x1={cx}
                  y1="45"
                  x2={cx}
                  y2="290"
                  stroke="#141518"
                  strokeWidth="2.2"
                />
              ))}
              {[50, 130, 210, 285].map((cy) => (
                <line
                  key={`hy-${cy}`}
                  x1="45"
                  y1={cy}
                  x2="215"
                  y2={cy}
                  stroke="#141518"
                  strokeWidth="2.2"
                />
              ))}
              {/* 12 RCC Column Footing Pads + Rebar Cores */}
              {[45, 130, 215].map((cx, xi) =>
                [50, 130, 210, 285].map((cy, yi) => (
                  <g key={`c-${xi}-${yi}`}>
                    <rect
                      x={cx - 11}
                      y={cy - 11}
                      width="22"
                      height="22"
                      fill="rgba(197,160,89,0.22)"
                      stroke="#9F7B38"
                      strokeWidth="1"
                    />
                    <rect
                      x={cx - 5}
                      y={cy - 5}
                      width="10"
                      height="10"
                      fill="#141518"
                    />
                    <text
                      x={cx + 13}
                      y={cy - 4}
                      fontSize="7.5"
                      fontWeight="700"
                      fill="#141518"
                    >
                      C{yi * 3 + xi + 1}
                    </text>
                  </g>
                ))
              )}
              <text
                x="130"
                y="334"
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="700"
                fill="#5A5E6B"
              >
                12-COLUMN PRELIMINARY RCC GRID (NOT FOR CONSTRUCTION)
              </text>
            </svg>
          </div>

          <div className="space-y-2 text-xs text-charcoal-muted">
            <p>
              <strong className="text-charcoal">Foundation Concept:</strong>{' '}
              {report.foundationConcept}
            </p>
            <p>
              <strong className="text-charcoal">Slab System:</strong>{' '}
              {report.structuralGrid.slabConcept}
            </p>
            <p>
              <strong className="text-charcoal">Staircase Flight:</strong>{' '}
              {report.structuralGrid.staircaseConcept}
            </p>
          </div>
        </div>

        {/* 3D Grey Structure & Solar Preview */}
        <div className="lg:col-span-7 rounded-3xl border border-charcoal/15 bg-white p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-serif text-xl font-bold text-charcoal">
                3D Structural Frame & Rooftop Solar Orientation
              </h3>
              <p className="text-xs text-charcoal-slate">
                Toggle between Raw Grey RCC/Brick Structure and Finished Rooftop Solar Array
              </p>
            </div>
            <button
              type="button"
              onClick={() => setPreviewSolar3D(!previewSolar3D)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold ${
                previewSolar3D
                  ? 'bg-emerald-700 text-white'
                  : 'bg-charcoal text-gold'
              }`}
            >
              {previewSolar3D ? (
                <>
                  <SunMedium className="h-3.5 w-3.5" />
                  Showing Rooftop Solar Array
                </>
              ) : (
                <>
                  <Layers className="h-3.5 w-3.5" />
                  Showing Raw Grey Structure
                </>
              )}
            </button>
          </div>

          <LuxuryVilla3D
            viewMode={previewSolar3D ? 'furnished' : 'grey'}
            lightingMode="day"
            showSolar={true}
            plotPreset={
              preset.widthFt <= 28
                ? '5 Marla'
                : preset.widthFt >= 45
                ? '1 Kanal'
                : '10 Marla'
            }
            className="h-[380px] w-full"
          />
        </div>
      </div>

      {/* Material Bill of Quantities (BOQ) Driven by Live Lahore DB Rates */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
              Synced with Lahore December 2026 SQL `material_rates`
            </span>
            <h2 className="font-serif text-2xl font-bold text-charcoal">
              Preliminary Grey Structure Material Quantities & Cost (PKR)
            </h2>
          </div>
          <span className="font-serif text-xl font-bold text-charcoal">
            Total: {formatPKR(report.totalGreyCostPkr)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-charcoal/10 text-[11px] uppercase tracking-wider text-charcoal-slate">
                <th className="py-2.5 pr-4">Material / Civil Work Item</th>
                <th className="py-2.5 pr-4">Estimated Quantity</th>
                <th className="py-2.5 pr-4">Unit</th>
                <th className="py-2.5 pr-4">DB Rate (PKR)</th>
                <th className="py-2.5 text-right">Estimated Total (PKR)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {report.materialsBoq.map((row) => (
                <tr key={row.item}>
                  <td className="py-3 pr-4 font-semibold text-charcoal">
                    {row.item}
                  </td>
                  <td className="py-3 pr-4 font-bold text-charcoal">
                    {row.quantity.toLocaleString()}
                  </td>
                  <td className="py-3 pr-4 text-charcoal-slate">{row.unit}</td>
                  <td className="py-3 pr-4 text-charcoal-muted">
                    {formatPKR(row.unitRatePkr)}
                  </td>
                  <td className="py-3 text-right font-bold text-charcoal">
                    {formatPKR(row.totalPkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Rooftop Solar & Thermal Insulation Advisory */}
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/55 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-800 text-white">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-serif text-xl font-bold text-charcoal">
                Rooftop Solar Capacity & Thermal Insulation Advisory
              </h2>
              <p className="text-xs text-charcoal-muted">
                {report.solarAdvisory.orientationTilt}
              </p>
            </div>
          </div>
          <div className="flex gap-3 text-xs">
            <div className="rounded-2xl bg-white px-4 py-2.5 border border-emerald-200">
              <span className="text-[10px] text-charcoal-slate block">Recommended Array</span>
              <strong className="text-base text-emerald-900">
                {report.solarAdvisory.recommendedCapacityKw} kW ({report.solarAdvisory.panelCount} Panels)
              </strong>
            </div>
            <div className="rounded-2xl bg-white px-4 py-2.5 border border-emerald-200">
              <span className="text-[10px] text-charcoal-slate block">Est. Monthly Yield</span>
              <strong className="text-base text-emerald-900">
                ~{report.solarAdvisory.estimatedMonthlyGenerationKwh.toLocaleString()} kWh
              </strong>
            </div>
          </div>
        </div>

        <ul className="grid gap-3 md:grid-cols-3 text-xs">
          {report.solarAdvisory.roofInsulationTips.map((tip) => (
            <li
              key={tip}
              className="rounded-2xl bg-white p-3.5 border border-emerald-200/70 text-charcoal-muted leading-relaxed"
            >
              {tip}
            </li>
          ))}
        </ul>
      </div>

      {/* Phase-Wise 10-Month Construction & Fantac Furniture Cashflow Schedule */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2.5">
            <CalendarClock className="h-5 w-5 text-gold-dark" />
            <div>
              <h2 className="font-serif text-2xl font-bold text-charcoal">
                10-Month Construction & Fantac Payment Cashflow Schedule
              </h2>
              <p className="text-xs text-charcoal-slate">
                Synchronizes Grey Structure, Finishing & Fantac Furniture Milestones (70% Advance • 25% Structure • 5% Pre-Delivery)
              </p>
            </div>
          </div>
          <span className="text-xs font-bold text-charcoal">
            Cumulative Cashflow: {formatPKRCompact(totalCashflowPkr)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-charcoal/10 text-[11px] uppercase tracking-wider text-charcoal-slate">
                <th className="py-2.5 pr-3">Month</th>
                <th className="py-2.5 pr-4">Construction & Finishing Stage</th>
                <th className="py-2.5 pr-3">Grey Civil</th>
                <th className="py-2.5 pr-3">Finishing</th>
                <th className="py-2.5 pr-3">Fantac Milestone (70/25/5%)</th>
                <th className="py-2.5 text-right">Monthly Outflow</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {report.cashflowSchedule.map((m) => (
                <tr
                  key={m.month}
                  className={m.fantacPkr > 0 ? 'bg-ivory/60' : ''}
                >
                  <td className="py-3 pr-3 font-bold text-charcoal whitespace-nowrap">
                    {m.month}
                  </td>
                  <td className="py-3 pr-4 text-charcoal-muted">{m.stage}</td>
                  <td className="py-3 pr-3">
                    {m.civilPkr > 0 ? formatPKRCompact(m.civilPkr) : '—'}
                  </td>
                  <td className="py-3 pr-3">
                    {m.finishingPkr > 0 ? formatPKRCompact(m.finishingPkr) : '—'}
                  </td>
                  <td className="py-3 pr-3">
                    {m.fantacPkr > 0 ? (
                      <div>
                        <span className="block font-bold text-gold-dark">
                          {formatPKRCompact(m.fantacPkr)}
                        </span>
                        <span className="text-[10px] text-charcoal-slate">
                          {m.fantacMilestone}
                        </span>
                      </div>
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-3 text-right font-bold text-charcoal whitespace-nowrap">
                    {formatPKR(m.monthlyTotalPkr)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
