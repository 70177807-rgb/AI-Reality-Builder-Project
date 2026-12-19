import React from 'react';
import { redirect } from 'next/navigation';
import { Database, Globe, Lock, ShieldCheck } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth';
import { getDatabaseHealthSummary } from '@/lib/db';
import { StudioSidebarLayout } from '@/components/layout/StudioSidebarLayout';

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/auth/login');
  }

  const health = getDatabaseHealthSummary();

  return (
    <StudioSidebarLayout
      user={user}
      title="Workspace Settings"
      subtitle="Currency, Security, Real-Time Database Engine & SSL Domain Configuration"
    >
      <div className="max-w-3xl space-y-5">
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Globe className="h-5 w-5 text-gold-dark" />
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Regional & Financial Defaults
            </h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-2xl bg-alabaster p-4">
              <span className="text-charcoal-slate block">Primary Currency</span>
              <strong className="text-sm text-charcoal">PKR (Pakistani Rupee)</strong>
            </div>
            <div className="rounded-2xl bg-alabaster p-4">
              <span className="text-charcoal-slate block">Market Rate Baseline</span>
              <strong className="text-sm text-charcoal">Lahore (Dec 2026 DB)</strong>
            </div>
            <div className="rounded-2xl bg-alabaster p-4">
              <span className="text-charcoal-slate block">Measurement Units</span>
              <strong className="text-sm text-charcoal">Marla / Kanal & Feet</strong>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <Database className="h-5 w-5 text-emerald-700" />
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Active Real-Time Database Telemetry
            </h2>
          </div>
          <p className="text-xs text-charcoal-muted">
            Engine: <strong>{health.engine}</strong>
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="rounded-xl bg-alabaster p-3">
              <span className="text-charcoal-slate block">Fantac Products</span>
              <strong className="text-base">{health.counts.products}</strong>
            </div>
            <div className="rounded-xl bg-alabaster p-3">
              <span className="text-charcoal-slate block">Material Rates</span>
              <strong className="text-base">{health.counts.rates}</strong>
            </div>
            <div className="rounded-xl bg-alabaster p-3">
              <span className="text-charcoal-slate block">Architect Records</span>
              <strong className="text-base">{health.counts.architects}</strong>
            </div>
            <div className="rounded-xl bg-alabaster p-3">
              <span className="text-charcoal-slate block">Society Bylaws</span>
              <strong className="text-base">{health.counts.bylaws}</strong>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 space-y-2 text-xs text-charcoal-muted">
          <div className="flex items-center gap-2 text-charcoal font-bold text-sm">
            <Lock className="h-4 w-4 text-gold-dark" />
            Security & Domain Status
          </div>
          <p>
            <ShieldCheck className="inline h-4 w-4 text-emerald-700 mr-1" />
            HTTP-Only Signed Session Cookies, Scrypt Key Derivation, Strict Project Ownership Isolation, and HSTS SSL Headers ready for <strong>https://airealitybuilder.com</strong>.
          </p>
        </div>
      </div>
    </StudioSidebarLayout>
  );
}
