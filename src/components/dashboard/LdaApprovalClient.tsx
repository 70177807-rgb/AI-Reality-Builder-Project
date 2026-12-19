'use client';

import React, { useState } from 'react';
import { CheckSquare, MessageCircle, ShieldAlert } from 'lucide-react';
import { LdaOfficialLogo } from '@/components/ui/LdaOfficialLogo';
import { buildWhatsAppLink } from '@/lib/utils';

export function LdaApprovalClient({
  bylaws,
}: {
  bylaws: Array<Record<string, unknown>>;
}) {
  const [selectedId, setSelectedId] = useState(String(bylaws[0]?.id || ''));
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const active = bylaws.find((b) => String(b.id) === selectedId) || bylaws[0];
  const checklist: string[] = active?.checklist_json
    ? JSON.parse(String(active.checklist_json))
    : [];

  const ldaWaUrl =
    buildWhatsAppLink(
      '923234424138',
      `Assalam-o-Alaikum, I am preparing preliminary approval documents under ${String(
        active?.authority_name || 'LDA'
      )} for a ${String(
        active?.plot_size_label || '10 Marla'
      )} plot via AI Reality Builder. Kindly guide me on certified submission steps.`
    ) || 'https://wa.me/923234424138';

  return (
    <div className="space-y-6">
      {/* Prominent Official LDA Emblem & Direct WhatsApp Header */}
      <div className="rounded-3xl border border-gold/40 bg-charcoal p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-5">
          <LdaOfficialLogo className="h-20 w-20 shrink-0" />
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-light">
              Lahore Development Authority & Society Bylaws Module
            </span>
            <h2 className="mt-1 font-serif text-2xl font-bold sm:text-3xl">
              LDA & Building Approval Preparation Assistant
            </h2>
            <p className="mt-1 text-xs text-white/75">
              Direct WhatsApp Guidance Desk:{' '}
              <a
                href={ldaWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-emerald-300 underline"
              >
                03234424138
              </a>
            </p>
          </div>
        </div>

        <a
          href={ldaWaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3.5 text-xs font-semibold text-white hover:bg-emerald-500 shrink-0"
        >
          <MessageCircle className="h-4 w-4" />
          Chat on WhatsApp (03234424138)
        </a>
      </div>

      {/* Mandatory Regulatory Disclaimer */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
        <ShieldAlert className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-bold">Official Certification & Regulatory Notice</p>
          <p className="mt-0.5 leading-relaxed">
            AI-generated plans and preliminary setback presets are <strong>not officially approved</strong>. Actual municipal submission, structural stability certificates, and building permits require certified drawings signed by a PCATP-registered Architect and PEC-registered Structural Engineer under current authority regulations.
          </p>
        </div>
      </div>

      {/* Authority Selector (LDA, DHA Lahore, Bahria Town) */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-3xl border border-charcoal/15 bg-white p-6 space-y-4">
          <h3 className="font-serif text-xl font-bold text-charcoal">
            Society Bylaws Presets (DB)
          </h3>
          <div className="space-y-2">
            {bylaws.map((b) => {
              const id = String(b.id);
              const isSelected = id === String(active?.id);
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setSelectedId(id)}
                  className={`w-full rounded-2xl border p-4 text-left transition-all ${
                    isSelected
                      ? 'border-gold bg-charcoal text-white'
                      : 'border-charcoal/10 bg-alabaster text-charcoal hover:border-gold'
                  }`}
                >
                  <p className="font-bold text-sm">{String(b.authority_name)}</p>
                  <p
                    className={`text-xs mt-0.5 ${
                      isSelected ? 'text-gold-light' : 'text-charcoal-slate'
                    }`}
                  >
                    Reference Plot: {String(b.plot_size_label)}
                  </p>
                </button>
              );
            })}
          </div>

          {active && (
            <div className="rounded-2xl bg-alabaster p-4 border border-charcoal/10 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-charcoal-slate">Front Setback:</span>
                <strong>{String(active.front_setback_ft)} ft</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-slate">Rear / Side Setback:</span>
                <strong>
                  {String(active.rear_setback_ft)} ft / {String(active.side_setback_ft)} ft
                </strong>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-slate">Max Ground Coverage:</span>
                <strong>{String(active.max_ground_coverage_pct)}%</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-charcoal-slate">Max Building Height:</span>
                <strong>{String(active.max_height_ft)} ft</strong>
              </div>
              <div className="pt-1 border-t border-charcoal/10">
                <span className="text-charcoal-slate block">Permitted Storeys:</span>
                <strong>{String(active.max_floors)}</strong>
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 rounded-3xl border border-charcoal/15 bg-white p-6">
          <h3 className="font-serif text-xl font-bold text-charcoal">
            Preliminary Document & Verification Checklist
          </h3>
          <p className="mt-1 text-xs text-charcoal-slate">
            Track required documents before submitting through your certified architect.
          </p>

          <div className="mt-5 space-y-3">
            {checklist.map((item, idx) => {
              const key = `${String(active?.id)}-${idx}`;
              const checked = Boolean(checkedItems[key]);
              return (
                <label
                  key={key}
                  className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer text-xs transition-colors ${
                    checked
                      ? 'border-emerald-300 bg-emerald-50/60'
                      : 'border-charcoal/10 bg-alabaster'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setCheckedItems((prev) => ({ ...prev, [key]: !checked }))
                    }
                    className="mt-0.5 h-4 w-4 accent-charcoal"
                  />
                  <span className="font-medium text-charcoal">{item}</span>
                </label>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-charcoal/10 pt-4 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-charcoal">
              <CheckSquare className="h-4 w-4 text-gold-dark" />
              Ready for Professional Review?
            </span>
            <a
              href={ldaWaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-emerald-700 hover:underline"
            >
              Send Checklist Inquiry via WhatsApp (03234424138) →
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
