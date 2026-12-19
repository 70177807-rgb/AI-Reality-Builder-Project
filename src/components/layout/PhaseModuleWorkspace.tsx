import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Clock, MessageCircle, ShieldAlert } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';

interface PhaseModuleWorkspaceProps {
  title: string;
  subtitle: string;
  phaseBadge: string;
  summary: string;
  liveNowItems: string[];
  upcomingPhaseItems: string[];
  disclaimer?: string;
  primaryCtaHref: string;
  primaryCtaLabel: string;
  whatsappUrl?: string;
  whatsappLabel?: string;
}

export async function PhaseModuleWorkspace({
  title,
  subtitle,
  phaseBadge,
  summary,
  liveNowItems,
  upcomingPhaseItems,
  disclaimer,
  primaryCtaHref,
  primaryCtaLabel,
  whatsappUrl,
  whatsappLabel,
}: PhaseModuleWorkspaceProps) {
  const user = await getCurrentUser();

  return (
    <StudioSidebarLayout user={user} title={title} subtitle={subtitle}>
      <div className="max-w-4xl space-y-6">
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-8 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-charcoal px-3.5 py-1 text-[11px] font-semibold text-gold">
            <Clock className="h-3.5 w-3.5" />
            {phaseBadge}
          </span>

          <h2 className="mt-4 font-serif text-2xl font-bold text-charcoal sm:text-3xl">
            {title}
          </h2>
          <p className="mt-2 text-sm text-charcoal-muted leading-relaxed">
            {summary}
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                Operational in Phase 1 Database
              </p>
              <ul className="mt-2.5 space-y-2 text-xs text-emerald-950">
                {liveNowItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-gold/40 bg-alabaster p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-charcoal">
                Scheduled Expansion ({phaseBadge})
              </p>
              <ul className="mt-2.5 space-y-2 text-xs text-charcoal-muted">
                {upcomingPhaseItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Clock className="h-4 w-4 text-gold-dark shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {disclaimer && (
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950">
              <ShieldAlert className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <span>{disclaimer}</span>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-charcoal/10 pt-5">
            <Link href={primaryCtaHref} className="btn-luxury-primary !py-2.5 !px-5 !text-xs">
              {primaryCtaLabel}
              <ArrowRight className="h-3.5 w-3.5 text-gold" />
            </Link>

            {whatsappUrl && whatsappLabel && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                <MessageCircle className="h-4 w-4" />
                {whatsappLabel}
              </a>
            )}
          </div>
        </div>
      </div>
    </StudioSidebarLayout>
  );
}
