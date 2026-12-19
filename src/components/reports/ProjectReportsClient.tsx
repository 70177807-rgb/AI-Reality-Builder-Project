'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { jsPDF } from 'jspdf';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  MapPin,
  MessageCircle,
  Printer,
  ShieldAlert,
} from 'lucide-react';
import {
  computeBudgetFromRatesList,
  computeGreyStructureAndCashflowFromRates,
  evaluateBylawComplianceFromList,
  generateThreeArchitecturalConcepts,
} from '@/lib/ai/pure-engines';
import { haversineDistanceKm } from '@/lib/geospatial/lahore-places';
import { buildWhatsAppLink, formatPKR, formatPKRCompact } from '@/lib/utils';

export function ProjectReportsClient({
  userProjects,
  vendor,
  bylaws,
  rates,
  roomPackages,
}: {
  userProjects: Array<Record<string, unknown>>;
  vendor: Record<string, unknown> | undefined;
  bylaws: Array<Record<string, unknown>>;
  rates: Array<Record<string, unknown>>;
  roomPackages: Array<{
    roomKey: string;
    roomName: string;
    verifiedProducts: Array<Record<string, unknown>>;
  }>;
}) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    userProjects[0] ? String(userProjects[0].id) : ''
  );
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [hydratedDossier, setHydratedDossier] = useState<any>(null);
  const [authorityCode, setAuthorityCode] = useState<'LDA' | 'DHA Lahore' | 'Bahria Town'>('LDA');
  const [generatingPdf, setGeneratingPdf] = useState(false);
  const [pdfSuccessMsg, setPdfSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedProjectId) return;
    fetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.project) {
          setHydratedDossier(data);
          const soc = String(data.project.society_area || '').toLowerCase();
          if (soc.includes('dha')) setAuthorityCode('DHA Lahore');
          else if (soc.includes('bahria')) setAuthorityCode('Bahria Town');
          else setAuthorityCode('LDA');
        }
      })
      .catch(() => {});
  }, [selectedProjectId]);

  // Build Comprehensive Report Model (from active SQL Project or Reference 10 Marla Villa)
  const dossier = useMemo(() => {
    const proj = hydratedDossier?.project;
    const plot = hydratedDossier?.plot;
    const reqs = hydratedDossier?.requirements;
    const bud = hydratedDossier?.budget;
    const shoppingList: Array<Record<string, unknown>> =
      hydratedDossier?.shoppingList || [];

    const title = String(proj?.title || 'DHA Phase 6 Lahore — 10 Marla Modern Villa');
    const plotSizeLabel = String(proj?.plot_size_label || '10 Marla');
    const society = String(proj?.society_area || 'DHA Phase 6, Lahore');
    const widthFt = Number(plot?.width_ft || 35);
    const lengthFt = Number(plot?.length_ft || 65);
    const lat = Number(plot?.latitude || 31.4739);
    const lng = Number(plot?.longitude || 74.4485);
    const orientation = String(plot?.orientation || 'North');
    const bedrooms = Number(reqs?.bedrooms || 4);
    const bathrooms = Number(reqs?.bathrooms || 5);
    const style = String(proj?.architectural_style || 'Modern');
    const tier = (proj?.budget_tier as 'Economy' | 'Standard' | 'Premium' | 'Luxury') || 'Premium';

    const distFantac = haversineDistanceKm(lat, lng, 31.4612, 74.4377);
    const distLda = haversineDistanceKm(lat, lng, 31.4697, 74.2728);

    const concepts = generateThreeArchitecturalConcepts({
      widthFt,
      lengthFt,
      bedrooms,
      style,
      includeBasement: Boolean(reqs?.basement),
      isCorner: Boolean(plot?.is_corner_plot),
    });
    const concept = concepts[0];

    const liveAlloc = computeBudgetFromRatesList(
      rates,
      plotSizeLabel === 'Custom' ? '10 Marla' : plotSizeLabel,
      tier === ('Custom' as string) ? 'Premium' : tier,
      concept.totalCoveredSqft
    );

    const totalBudgetPkr = Number(bud?.total_budget_pkr || liveAlloc.totalEstimatedPkr);
    const greyReport = computeGreyStructureAndCashflowFromRates(rates, {
      coveredSqft: concept.totalCoveredSqft,
      plotWidthFt: widthFt,
      plotLengthFt: lengthFt,
      includeBasement: Boolean(reqs?.basement),
      finishingAndInteriorPkr: liveAlloc.finishingPkr + liveAlloc.interiorDesignPkr,
      fantacFurnitureTotalPkr: liveAlloc.furniturePkr,
    });

    const compliance = evaluateBylawComplianceFromList(bylaws, {
      authorityCode,
      plotWidthFt: widthFt,
      plotLengthFt: lengthFt,
      groundCoveredSqft:
        concept.floors.find((f) => f.level === 'Ground Floor')?.coveredSqft || 1400,
    });

    const activeBylaw =
      bylaws.find((b) => String(b.authority_code) === authorityCode) || bylaws[0];
    const checklist: string[] = activeBylaw?.checklist_json
      ? JSON.parse(String(activeBylaw.checklist_json))
      : [];

    return {
      title,
      plotSizeLabel,
      society,
      widthFt,
      lengthFt,
      lat,
      lng,
      orientation,
      bedrooms,
      bathrooms,
      style,
      tier,
      romanNotes: String(reqs?.roman_urdu_input || 'Double-storey contemporary Pakistani family layout'),
      distFantac,
      distLda,
      concept,
      liveAlloc,
      totalBudgetPkr,
      greyReport,
      roomPackages,
      shoppingList,
      compliance,
      checklist,
    };
  }, [hydratedDossier, authorityCode, bylaws, rates, roomPackages]);

  async function handleDownloadPdfDossier() {
    setGeneratingPdf(true);
    setPdfSuccessMsg(null);
    try {
      const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = doc.internal.pageSize.getWidth();
      let y = 18;

      const checkPage = (needed = 18) => {
        if (y + needed > 276) {
          doc.addPage();
          y = 18;
        }
      };

      // Header Banner
      doc.setFillColor(20, 21, 24);
      doc.rect(0, 0, pageW, 34, 'F');
      doc.setTextColor(197, 160, 89);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(17);
      doc.text('AI REALITY BUILDER — ARCHITECTURAL & PKR DOSSIER', 14, 14);
      doc.setTextColor(250, 249, 245);
      doc.setFontSize(9.5);
      doc.setFont('helvetica', 'normal');
      doc.text(
        '"Your Land. Your Budget. Your Dream Home. Built with AI." | https://airealitybuilder.com',
        14,
        21
      );
      doc.text(
        `Project: ${dossier.title} | Generated: ${new Date().toISOString().slice(0, 10)} | Currency: PKR`,
        14,
        27
      );

      y = 43;

      const addSectionTitle = (heading: string) => {
        checkPage(16);
        doc.setFillColor(243, 239, 230);
        doc.rect(14, y - 4.5, pageW - 28, 7.5, 'F');
        doc.setTextColor(20, 21, 24);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.text(heading, 16, y + 0.5);
        y += 8;
      };

      const addBodyLine = (label: string, val: string) => {
        checkPage(8);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(30, 32, 37);
        doc.text(`${label}: `, 16, y);
        const lw = doc.getTextWidth(`${label}: `);
        doc.setFont('helvetica', 'normal');
        const wrapped = doc.splitTextToSize(val, pageW - 32 - lw);
        doc.text(wrapped, 16 + lw, y);
        y += wrapped.length * 4.6 + 1;
      };

      // 1. Plot & Live Geospatial Coordinates
      addSectionTitle('1. PLOT DETAILS, GPS COORDINATES & PARTNER DISTANCES');
      addBodyLine('Location / Society', `${dossier.society} (${dossier.plotSizeLabel})`);
      addBodyLine(
        'Dimensions & Area',
        `${dossier.widthFt} ft x ${dossier.lengthFt} ft (${Math.round(
          dossier.widthFt * dossier.lengthFt
        ).toLocaleString()} sq.ft. plot | ${dossier.orientation}-Facing)`
      );
      addBodyLine(
        'Live GPS Coordinates',
        `${dossier.lat.toFixed(6)} N, ${dossier.lng.toFixed(6)} E (https://www.google.com/maps?q=${dossier.lat},${dossier.lng})`
      );
      addBodyLine(
        'Verified Partner Distances',
        `~${dossier.distFantac} km to Fantac Furniture (Bedian Rd DHA Ph 6) | ~${dossier.distLda} km to LDA One-Window Johar Town`
      );
      addBodyLine(
        'Survey Disclaimer',
        'GPS pins and drawn boundaries are for preliminary planning only and do not replace an official site survey.'
      );
      y += 2;

      // 2. Requirements & Floor Plan Room Schedule
      addSectionTitle('2. REQUIREMENTS, FLOOR PLAN DIMENSIONS & EXTERIOR ELEVATION');
      addBodyLine(
        'Program & Style',
        `${dossier.bedrooms} Bedrooms, ${dossier.bathrooms} Bathrooms | Style: ${dossier.style} | Covered Area: ${dossier.concept.totalCoveredSqft.toLocaleString()} sq.ft.`
      );
      addBodyLine('Client Notes / Roman Urdu', dossier.romanNotes);
      for (const fl of dossier.concept.floors) {
        addBodyLine(
          `${fl.level} (${fl.coveredSqft} sq.ft.)`,
          fl.rooms.map((r) => `${r.name} [${r.widthFt}'x${r.lengthFt}']`).join(' | ')
        );
      }
      addBodyLine(
        'Elevation & Solar Spec',
        `Max Height +${dossier.concept.elevations.totalHeightFt} ft | Materials: ${dossier.concept.elevations.facadeMaterials.join(
          ', '
        )} | Solar Recommended: ${dossier.concept.solarKwRecommended} kW`
      );
      y += 2;

      // 3. Budget & Construction Cost Breakdown
      addSectionTitle('3. PKR BUDGET ALLOCATION & CONSTRUCTION COST BREAKDOWN');
      addBodyLine('Total Planned Budget', `${formatPKR(dossier.totalBudgetPkr)} (${dossier.tier} Tier, +/-10% preliminary market range)`);
      addBodyLine('Grey Structure', formatPKR(dossier.liveAlloc.greyStructurePkr));
      addBodyLine('Architectural Finishing & MEP', formatPKR(dossier.liveAlloc.finishingPkr));
      addBodyLine('Interior Design & Joinery', formatPKR(dossier.liveAlloc.interiorDesignPkr));
      addBodyLine('Fantac Furniture Allocation', formatPKR(dossier.liveAlloc.furniturePkr));
      addBodyLine('Wall Treatments & Decoration', formatPKR(dossier.liveAlloc.decorationPkr));
      addBodyLine('Lawn & Exterior Landscaping', formatPKR(dossier.liveAlloc.landscapingPkr));
      y += 2;

      // 4. Grey Structure Material BOQ
      addSectionTitle('4. GREY STRUCTURE MATERIAL ESTIMATES (PEC VERIFICATION MANDATORY)');
      for (const m of dossier.greyReport.materialsBoq) {
        addBodyLine(
          m.item,
          `${m.quantity.toLocaleString()} ${m.unit} @ ${formatPKR(m.unitRatePkr)} = ${formatPKR(m.totalPkr)}`
        );
      }
      addBodyLine(
        'Mandatory Structural Notice',
        'Qualified PEC-registered Structural Engineer verification is mandatory for foundation, soil test & reinforcement drawings prior to construction.'
      );
      y += 2;

      // 5. Fantac Furniture Shopping List & 10-Month Cashflow
      addSectionTitle('5. VERIFIED FANTAC FURNITURE LIST & PAYMENT MILESTONES (70% / 25% / 5%)');
      addBodyLine(
        'Verified Vendor',
        `Fantac Furniture — Bedian Road, Near Phase 6, DHA, Lahore Cantt. | Contact: ${String(
          vendor?.sales_contact_name || 'Miss Sumbal'
        )} | Instagram: https://www.instagram.com/w.fantacofficial/`
      );
      addBodyLine(
        'Payment Terms',
        '70% advance, 25% upon structure completion, balance before delivery (Excludes glass tops, mattresses & freight unless quoted).'
      );
      if (dossier.shoppingList.length > 0) {
        for (const item of dossier.shoppingList) {
          addBodyLine(
            `${String(item.sku)} — ${String(item.name)}`,
            `${formatPKR(Number(item.price_pkr_min))} [${String(item.room_assigned)}]`
          );
        }
      } else {
        for (const rp of dossier.roomPackages.slice(0, 4)) {
          addBodyLine(
            rp.roomName,
            rp.verifiedProducts
              .map(
                (vp) =>
                  `${String((vp as Record<string, unknown>).name)} (${formatPKR(
                    Number((vp as Record<string, unknown>).price_pkr_min)
                  )})`
              )
              .join(' + ')
          );
        }
      }
      y += 2;

      // 6. Cashflow Schedule
      addSectionTitle('6. PHASE-WISE 10-MONTH CONSTRUCTION & FANTAC CASHFLOW');
      for (const cm of dossier.greyReport.cashflowSchedule) {
        addBodyLine(
          `${cm.month} (${formatPKR(cm.monthlyTotalPkr)})`,
          `${cm.stage}${cm.fantacPkr > 0 ? ` [${cm.fantacMilestone}: ${formatPKR(cm.fantacPkr)}]` : ''}`
        );
      }
      y += 2;

      // 7. LDA / Society Bylaws & Verified Direct Contacts
      addSectionTitle(`7. ${dossier.compliance.authorityName.toUpperCase()} CHECKLIST & CONTACTS`);
      addBodyLine(
        'Preliminary Coverage Check',
        `Actual Ground Coverage: ${dossier.compliance.actualCoveragePct}% vs Max Allowed: ${dossier.compliance.maxAllowedCoveragePct}% (${
          dossier.compliance.isCoverageCompliant ? 'Preliminary Pass' : 'Requires Setback Adjustment'
        })`
      );
      for (const chk of dossier.checklist) {
        addBodyLine('Checklist Item', `[ ] ${chk}`);
      }
      addBodyLine(
        'Official Regulatory Notice',
        'AI-generated plans are NEVER officially approved. Formal municipal approval requires certified PCATP/PEC submission.'
      );
      addBodyLine('Lead Architect WhatsApp', '03054507020 (https://wa.me/923054507020)');
      addBodyLine('LDA Approval Guidance WhatsApp', '03234424138 (https://wa.me/923234424138)');
      addBodyLine(
        'Fantac Furniture Contact',
        `${String(vendor?.sales_contact_name || 'Miss Sumbal')} | pkfantac@gmail.com | https://www.instagram.com/w.fantacofficial/`
      );

      const safeFile = `AI-Reality-Builder-${dossier.title
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .slice(0, 36)}.pdf`;
      doc.save(safeFile);

      if (selectedProjectId) {
        await fetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            section: 'log_pdf_report',
            fileName: safeFile,
            summary: {
              title: dossier.title,
              totalBudgetPkr: dossier.totalBudgetPkr,
              coveredSqft: dossier.concept.totalCoveredSqft,
              authorityCode,
            },
          }),
        });
      }

      setPdfSuccessMsg(`Downloaded "${safeFile}" and logged report entry in SQL database.`);
    } finally {
      setGeneratingPdf(false);
    }
  }

  // OpenStreetMap static embed bbox around pinned plot coordinates
  const bbox = `${(dossier.lng - 0.008).toFixed(5)}%2C${(dossier.lat - 0.005).toFixed(
    5
  )}%2C${(dossier.lng + 0.008).toFixed(5)}%2C${(dossier.lat + 0.005).toFixed(5)}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${dossier.lat}%2C${dossier.lng}`;

  const archWa =
    buildWhatsAppLink(
      '923054507020',
      `Assalam-o-Alaikum, sharing my exported AI Reality Builder Project Dossier for "${dossier.title}" (${dossier.plotSizeLabel}, Est. ${formatPKRCompact(
        dossier.totalBudgetPkr
      )}).`
    ) || 'https://wa.me/923054507020';

  const ldaWa =
    buildWhatsAppLink(
      '923234424138',
      `Assalam-o-Alaikum, inquiring regarding ${authorityCode} building plan approval checklist for "${dossier.title}" (${dossier.plotSizeLabel}).`
    ) || 'https://wa.me/923234424138';

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          {userProjects.length > 0 ? (
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                Select Project to Export
              </label>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="input-luxury mt-1 min-w-[250px] font-semibold"
              >
                {userProjects.map((p) => (
                  <option key={String(p.id)} value={String(p.id)}>
                    {String(p.title)} ({String(p.plot_size_label)})
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="text-xs text-charcoal-slate">
              Previewing Reference 10 Marla Dossier •{' '}
              <Link href="/projects/new" className="font-bold text-gold-dark underline">
                Create a Custom Project
              </Link>
            </p>
          )}

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
              Bylaws Authority
            </label>
            <select
              value={authorityCode}
              onChange={(e) =>
                setAuthorityCode(
                  e.target.value as 'LDA' | 'DHA Lahore' | 'Bahria Town'
                )
              }
              className="input-luxury mt-1 font-semibold"
            >
              <option value="LDA">LDA Lahore</option>
              <option value="DHA Lahore">DHA Lahore</option>
              <option value="Bahria Town">Bahria Town Lahore</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-luxury-outline !py-2.5 !px-4 !text-xs"
          >
            <Printer className="h-4 w-4" />
            Print A4 View
          </button>
          <button
            type="button"
            disabled={generatingPdf}
            onClick={handleDownloadPdfDossier}
            className="btn-luxury-gold !py-2.5 !px-6 !text-xs"
          >
            <Download className="h-4 w-4" />
            {generatingPdf ? 'Compiling PDF...' : 'Download Complete PDF Report'}
          </button>
        </div>
      </div>

      {pdfSuccessMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {pdfSuccessMsg}
        </div>
      )}

      {/* Interactive Dossier Preview Sheet */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-10 shadow-luxury space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-charcoal/15 pb-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-gold-dark">
              <FileText className="h-3.5 w-3.5" />
              AI Reality Builder • Comprehensive Client Dossier
            </span>
            <h2 className="mt-1 font-serif text-3xl font-bold text-charcoal">
              {dossier.title}
            </h2>
            <p className="mt-1 text-xs text-charcoal-slate">
              {dossier.society} • {dossier.widthFt} ft × {dossier.lengthFt} ft ({dossier.plotSizeLabel}) •{' '}
              {dossier.concept.totalCoveredSqft.toLocaleString()} sq.ft. Covered • {dossier.style} Style
            </p>
          </div>
          <div className="text-right">
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
              Estimated Project Total (PKR)
            </span>
            <span className="font-serif text-3xl font-bold text-charcoal">
              {formatPKRCompact(dossier.totalBudgetPkr)}
            </span>
            <span className="block text-[11px] text-charcoal-slate">
              {formatPKR(dossier.totalBudgetPkr)} (±10% range)
            </span>
          </div>
        </div>

        {/* 1. Embedded Map Snapshot + Coordinates */}
        <div className="grid gap-6 lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-charcoal/15">
            <iframe
              title="Pinned Plot Map Snapshot"
              src={osmEmbedUrl}
              className="h-56 w-full border-0"
              loading="lazy"
            />
          </div>
          <div className="lg:col-span-6 space-y-2.5 text-xs">
            <h3 className="font-serif text-xl font-bold text-charcoal flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-gold-dark" />
              Geolocation & Verified Partner Proximity
            </h3>
            <p>
              <strong>Coordinates:</strong> {dossier.lat.toFixed(5)}° N, {dossier.lng.toFixed(5)}° E ({dossier.orientation}-Facing)
            </p>
            <p>
              <strong>Distance to Fantac Furniture Showroom (Bedian Rd):</strong> ~{dossier.distFantac} km
            </p>
            <p>
              <strong>Distance to LDA One-Window (Johar Town):</strong> ~{dossier.distLda} km
            </p>
            <a
              href={`https://www.google.com/maps?q=${dossier.lat},${dossier.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-gold-dark underline"
            >
              Open Exact Pin in Google Maps <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* 2. Summary Grids: Floor Plan Rooms + Material BOQ */}
        <div className="grid gap-6 md:grid-cols-2 text-xs">
          <div className="rounded-2xl bg-alabaster p-5 border border-charcoal/10 space-y-2">
            <h3 className="font-serif text-lg font-bold text-charcoal">
              Architectural Room Dimension Schedule
            </h3>
            {dossier.concept.floors.map((fl) => (
              <div key={fl.level} className="pt-1">
                <p className="font-bold text-gold-dark">
                  {fl.level} ({fl.coveredSqft} sq.ft.)
                </p>
                <ul className="mt-1 space-y-0.5 text-charcoal-muted">
                  {fl.rooms.map((rm) => (
                    <li key={rm.id} className="flex justify-between">
                      <span>{rm.name}</span>
                      <strong>
                        {rm.widthFt}&apos; × {rm.lengthFt}&apos;
                      </strong>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-alabaster p-5 border border-charcoal/10 space-y-2">
            <h3 className="font-serif text-lg font-bold text-charcoal">
              Grey Structure BOQ & PKR Budget Summary
            </h3>
            <ul className="space-y-1 text-charcoal-muted">
              {dossier.greyReport.materialsBoq.slice(0, 6).map((m) => (
                <li key={m.item} className="flex justify-between">
                  <span>
                    {m.item} ({m.quantity.toLocaleString()} {m.unit})
                  </span>
                  <strong>{formatPKR(m.totalPkr)}</strong>
                </li>
              ))}
            </ul>
            <div className="border-t border-charcoal/10 pt-2 mt-2 space-y-1">
              <div className="flex justify-between">
                <span>Rooftop Solar Advisory:</span>
                <strong>{dossier.greyReport.solarAdvisory.recommendedCapacityKw} kW South-Tilted</strong>
              </div>
              <div className="flex justify-between">
                <span>{dossier.compliance.authorityName} Ground Coverage:</span>
                <strong>
                  {dossier.compliance.actualCoveragePct}% (Max {dossier.compliance.maxAllowedCoveragePct}%)
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* Mandatory Disclaimers & Direct WhatsApp Links */}
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex items-start gap-2.5">
          <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
          <span>
            <strong>Professional Verification Requirements:</strong> Preliminary AI concepts, BOQ quantities, GPS boundaries, and bylaw presets are not officially approved construction documents. Formal site survey, PEC-registered Structural Engineer calculations, and PCATP-registered Architect submission signatures are mandatory.
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href={archWa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <MessageCircle className="h-4 w-4" />
            Lead Architect WhatsApp (03054507020)
          </a>
          <a
            href={ldaWa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
          >
            <MessageCircle className="h-4 w-4" />
            LDA Guidance WhatsApp (03234424138)
          </a>
          <a
            href="https://www.instagram.com/w.fantacofficial/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/20 px-5 py-2.5 text-xs font-semibold text-charcoal hover:border-gold"
          >
            Fantac Official Instagram (@w.fantacofficial) <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
