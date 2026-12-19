'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  CheckCircle2,
  Database,
  Download,
  KeyRound,
  MessageCircle,
  PlusCircle,
  Save,
  ShieldCheck,
  ShoppingBag,
  Users,
} from 'lucide-react';
import { formatPKR } from '@/lib/utils';

interface AdminCmsClientProps {
  isAdmin: boolean;
  canBootstrap: boolean;
  initialVendor: Record<string, unknown> | undefined;
  initialPrimaryArchitect: Record<string, unknown> | undefined;
  initialRates: Array<Record<string, unknown>>;
  initialProducts?: Array<Record<string, unknown>>;
  initialLeads: Array<Record<string, unknown>>;
  initialAllProjects: Array<Record<string, unknown>>;
}

export function AdminCmsClient({
  isAdmin,
  canBootstrap,
  initialVendor,
  initialPrimaryArchitect,
  initialRates,
  initialProducts = [],
  initialLeads,
  initialAllProjects,
}: AdminCmsClientProps) {
  const router = useRouter();
  const [setupKey, setSetupKey] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Miss Sumbal (Fantac) Live WhatsApp CMS State
  const [sumbalPhone, setSumbalPhone] = useState(
    (initialVendor?.whatsapp_number as string) || ''
  );
  const [salesContactName, setSalesContactName] = useState(
    (initialVendor?.sales_contact_name as string) || 'Miss Sumbal'
  );

  // Primary Architect (03054507020) Live Profile CMS State
  const [archFirmName, setArchFirmName] = useState(
    (initialPrimaryArchitect?.firm_name as string) || ''
  );
  const [archPhone, setArchPhone] = useState(
    (initialPrimaryArchitect?.display_phone as string) || '03054507020'
  );
  const [archInstagram, setArchInstagram] = useState(
    (initialPrimaryArchitect?.instagram_url as string) || ''
  );
  const [archWebsite, setArchWebsite] = useState(
    (initialPrimaryArchitect?.website_url as string) || ''
  );
  const [archRateSqft, setArchRateSqft] = useState(
    initialPrimaryArchitect?.rate_per_sqft_pkr
      ? String(initialPrimaryArchitect.rate_per_sqft_pkr)
      : ''
  );

  // Material Rates Editable Map
  const [rateValues, setRateValues] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const r of initialRates) {
      map[String(r.id)] = String(r.rate_pkr_default);
    }
    return map;
  });

  // Fantac Product Price CMS & New SKU Creator
  const [productPrices, setProductPrices] = useState<Record<string, string>>(() => {
    const map: Record<string, string> = {};
    for (const p of initialProducts) {
      map[String(p.id)] = String(p.price_pkr_min);
    }
    return map;
  });
  const [newSku, setNewSku] = useState('');
  const [newProdName, setNewProdName] = useState('');
  const [newProdCat, setNewProdCat] = useState('Sofas & Living Seating');
  const [newProdPrice, setNewProdPrice] = useState('');

  function handleExportLeadsCsv() {
    const headers = ['Timestamp', 'Action', 'Name', 'Email', 'Phone', 'Plot Size', 'Plot Address', 'Budget PKR', 'Notes'];
    const lines = initialLeads.map((l) =>
      [
        l.created_at,
        l.action_type,
        l.visitor_name || '',
        l.email || '',
        l.phone || '',
        l.plot_size || '',
        l.plot_address || '',
        l.budget_pkr || '',
        l.quotation_notes || '',
      ]
        .map((cell) => `"${String(cell).replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [headers.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AI-Reality-Builder-Leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function postCms(payload: Record<string, unknown>, successText: string) {
    setStatusMsg(null);
    setErrorMsg(null);
    const res = await fetch('/api/admin/cms', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorMsg(data.error || 'Action failed.');
    } else {
      setStatusMsg(successText);
      router.refresh();
    }
  }

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto rounded-3xl border border-charcoal/15 bg-white p-8 shadow-luxury">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-charcoal text-gold">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-serif text-2xl font-bold text-charcoal">
              Admin Governance Access
            </h2>
            <p className="text-xs text-charcoal-slate">
              Live Rate, Vendor WhatsApp & Lead Management CMS
            </p>
          </div>
        </div>

        {errorMsg && (
          <div className="mt-4 rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
            {errorMsg}
          </div>
        )}

        {canBootstrap ? (
          <div className="mt-6 space-y-4">
            <p className="text-xs leading-relaxed text-charcoal-muted">
              No administrator account has been claimed yet (zero fake pre-made admin accounts). Enter your server&apos;s{' '}
              <code className="rounded bg-ivory px-1.5 py-0.5">ADMIN_SETUP_KEY</code> from{' '}
              <code className="rounded bg-ivory px-1.5 py-0.5">.env</code> to elevate your signed-in account to Administrator.
            </p>
            <input
              type="password"
              value={setupKey}
              onChange={(e) => setSetupKey(e.target.value)}
              placeholder="Enter ADMIN_SETUP_KEY"
              className="input-luxury"
            />
            <button
              type="button"
              onClick={() =>
                postCms(
                  { action: 'bootstrap_admin', setupKey },
                  'Administrator privileges activated!'
                )
              }
              className="btn-luxury-primary w-full"
            >
              <ShieldCheck className="h-4 w-4 text-gold" />
              Activate Initial Admin Account
            </button>
          </div>
        ) : (
          <p className="mt-5 text-xs text-charcoal-muted">
            Your current account has standard client access. Sign in with an authorized Administrator account to edit live rates and vendor contacts.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {statusMsg && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-3.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          {statusMsg} — Broadcasted live to all connected clients via Realtime SSE.
        </div>
      )}
      {errorMsg && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-3.5 text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      {/* 1. LIVE VENDOR & ARCHITECT WHATSAPP CMS */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Miss Sumbal (Fantac Furniture) Live WhatsApp Field */}
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
                Real-Time Vendor Table (`vendors.whatsapp_number`)
              </span>
              <h2 className="font-serif text-xl font-bold text-charcoal">
                Fantac Furniture — Miss Sumbal Direct WhatsApp
              </h2>
            </div>
            <MessageCircle className="h-5 w-5 text-emerald-700" />
          </div>

          <p className="text-xs text-charcoal-slate">
            Plugging in Miss Sumbal&apos;s live mobile number here immediately activates direct{' '}
            <code>https://wa.me/92XXXXXXXXXX</code> links across all 68 Fantac product cards with zero code changes. Leave blank to keep flagged as awaiting live number.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Sales Representative Name
              </label>
              <input
                type="text"
                value={salesContactName}
                onChange={(e) => setSalesContactName(e.target.value)}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Live WhatsApp Number (PK)
              </label>
              <input
                type="tel"
                value={sumbalPhone}
                onChange={(e) => setSumbalPhone(e.target.value)}
                placeholder="e.g. 03001234567 (Currently unseeded)"
                className="input-luxury"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              postCms(
                {
                  action: 'update_fantac_whatsapp',
                  whatsappNumber: sumbalPhone,
                  salesContactName,
                },
                `Updated ${salesContactName}'s live WhatsApp record`
              )
            }
            className="btn-luxury-primary !py-2.5 !px-5 !text-xs"
          >
            <Save className="h-3.5 w-3.5 text-gold" />
            Save Fantac WhatsApp Live
          </button>
        </div>

        {/* Primary Architect (03054507020) Profile CMS */}
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
              Real-Time Architect Table (`architect_firms`)
            </span>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Primary Architect Profile (03054507020)
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Verified Firm Name
              </label>
              <input
                type="text"
                value={archFirmName}
                onChange={(e) => setArchFirmName(e.target.value)}
                placeholder="Enter verified firm name..."
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Direct WhatsApp Phone
              </label>
              <input
                type="tel"
                value={archPhone}
                onChange={(e) => setArchPhone(e.target.value)}
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Official Instagram URL
              </label>
              <input
                type="url"
                value={archInstagram}
                onChange={(e) => setArchInstagram(e.target.value)}
                placeholder="https://www.instagram.com/..."
                className="input-luxury"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
                Design Fee (PKR / sq.ft.)
              </label>
              <input
                type="number"
                value={archRateSqft}
                onChange={(e) => setArchRateSqft(e.target.value)}
                placeholder="e.g. 180"
                className="input-luxury"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              postCms(
                {
                  action: 'update_primary_architect',
                  firmName: archFirmName,
                  whatsappNumber: archPhone,
                  displayPhone: archPhone,
                  instagramUrl: archInstagram,
                  websiteUrl: archWebsite,
                  ratePerSqftPkr: archRateSqft,
                },
                'Updated Primary Architect record live'
              )
            }
            className="btn-luxury-primary !py-2.5 !px-5 !text-xs"
          >
            <Save className="h-3.5 w-3.5 text-gold" />
            Save Architect Profile Live
          </button>
        </div>
      </div>

      {/* 2. LIVE LAHORE PKR MATERIAL RATES CMS */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
              Live Construction Cost Engine Inputs (`material_rates`)
            </span>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Lahore Material & Labour Rates (PKR)
            </h2>
          </div>
          <Database className="h-5 w-5 text-gold-dark" />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-charcoal/10 text-[11px] uppercase tracking-wider text-charcoal-slate">
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Material / Specification</th>
                <th className="py-2.5 pr-4">Unit</th>
                <th className="py-2.5 pr-4">Active PKR Rate</th>
                <th className="py-2.5">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {initialRates.map((r) => {
                const id = String(r.id);
                return (
                  <tr key={id}>
                    <td className="py-3 pr-4 font-semibold text-charcoal">
                      {String(r.category)}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-charcoal">{String(r.item_name)}</p>
                      <p className="text-[11px] text-charcoal-slate">
                        {String(r.brand_or_grade)}
                      </p>
                    </td>
                    <td className="py-3 pr-4 text-charcoal-slate">{String(r.unit)}</td>
                    <td className="py-3 pr-4">
                      <input
                        type="number"
                        value={rateValues[id] ?? ''}
                        onChange={(e) =>
                          setRateValues((prev) => ({ ...prev, [id]: e.target.value }))
                        }
                        className="w-32 rounded-lg border border-charcoal/20 px-2.5 py-1.5 text-xs font-bold"
                      />
                    </td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() =>
                          postCms(
                            {
                              action: 'update_material_rate',
                              id,
                              ratePkrDefault: Number(rateValues[id]),
                            },
                            `Updated ${String(r.item_name)} to PKR ${rateValues[id]}`
                          )
                        }
                        className="rounded-lg bg-charcoal px-3 py-1.5 text-[11px] font-semibold text-gold hover:bg-charcoal-soft"
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. FANTAC FURNITURE LIVE PRODUCT CATALOG CMS */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-gold-dark">
              Live Product Catalog (`furniture_products` — {initialProducts.length} SKUs)
            </span>
            <h2 className="font-serif text-xl font-bold text-charcoal">
              Fantac Furniture Live Price & SKU Manager
            </h2>
          </div>
          <ShoppingBag className="h-5 w-5 text-gold-dark" />
        </div>

        {/* Add / Upsert Verified Fantac SKU */}
        <div className="grid gap-3 sm:grid-cols-5 rounded-2xl bg-alabaster p-4 border border-charcoal/10 items-end">
          <div>
            <label className="block text-[11px] font-semibold text-charcoal-slate mb-1">
              SKU Code
            </label>
            <input
              type="text"
              value={newSku}
              onChange={(e) => setNewSku(e.target.value)}
              placeholder="FNT-SOF-013"
              className="input-luxury !py-2 !text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-semibold text-charcoal-slate mb-1">
              Verified Product Name
            </label>
            <input
              type="text"
              value={newProdName}
              onChange={(e) => setNewProdName(e.target.value)}
              placeholder="Signature Lounge Ensemble"
              className="input-luxury !py-2 !text-xs"
            />
          </div>
          <div>
            <label className="block text-[11px] font-semibold text-charcoal-slate mb-1">
              Price (PKR)
            </label>
            <input
              type="number"
              value={newProdPrice}
              onChange={(e) => setNewProdPrice(e.target.value)}
              placeholder="480000"
              className="input-luxury !py-2 !text-xs"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              postCms(
                {
                  action: 'add_fantac_product',
                  sku: newSku,
                  name: newProdName,
                  category: newProdCat,
                  priceMin: Number(newProdPrice),
                },
                `Saved Fantac SKU ${newSku}`
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-charcoal px-4 py-2.5 text-xs font-semibold text-gold hover:bg-charcoal-soft"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Save SKU
          </button>
        </div>

        {initialProducts.length > 0 && (
          <div className="max-h-72 overflow-y-auto divide-y divide-charcoal/10 pr-1 text-xs">
            {initialProducts.slice(0, 20).map((prod) => {
              const pid = String(prod.id);
              return (
                <div
                  key={pid}
                  className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                >
                  <div>
                    <span className="font-bold text-charcoal">
                      {String(prod.sku)} — {String(prod.name)}
                    </span>
                    <span className="ml-2 text-[11px] text-charcoal-slate">
                      ({String(prod.category)})
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={productPrices[pid] ?? ''}
                      onChange={(e) =>
                        setProductPrices((prev) => ({
                          ...prev,
                          [pid]: e.target.value,
                        }))
                      }
                      className="w-32 rounded-lg border border-charcoal/20 px-2.5 py-1 text-right font-bold"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        postCms(
                          {
                            action: 'update_product_price',
                            id: pid,
                            priceMin: Number(productPrices[pid]),
                          },
                          `Updated ${String(prod.name)} price to PKR ${productPrices[pid]}`
                        )
                      }
                      className="rounded-lg bg-charcoal px-3 py-1 text-[11px] font-semibold text-gold"
                    >
                      Save PKR
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. REAL-TIME INCOMING LEADS & SAVED CLIENT PROJECTS */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-xl font-bold text-charcoal">
              Incoming Visitor & WhatsApp Activity ({initialLeads.length})
            </h3>
            <div className="flex items-center gap-2">
              {initialLeads.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportLeadsCsv}
                  className="inline-flex items-center gap-1 rounded-lg border border-charcoal/15 px-2.5 py-1 text-[11px] font-semibold hover:border-gold"
                >
                  <Download className="h-3 w-3" />
                  Export CSV
                </button>
              )}
              <Users className="h-5 w-5 text-gold-dark" />
            </div>
          </div>
          {initialLeads.length === 0 ? (
            <p className="text-xs text-charcoal-slate">No activity logged yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {initialLeads.map((lead) => (
                <div
                  key={String(lead.id)}
                  className="rounded-xl border border-charcoal/10 bg-alabaster p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-charcoal">
                      {String(lead.action_type)}
                    </span>
                    <span className="text-[10px] text-charcoal-slate">
                      {String(lead.created_at).slice(0, 19).replace('T', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 text-charcoal-muted">
                    {lead.visitor_name ? `${String(lead.visitor_name)} • ` : ''}
                    {lead.email ? `${String(lead.email)} • ` : ''}
                    {lead.phone ? String(lead.phone) : 'Anonymous Visitor'}
                  </p>
                  {Boolean(lead.quotation_notes) && (
                    <p className="mt-1 text-[11px] text-gold-dark">
                      {String(lead.quotation_notes)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-bold text-charcoal mb-4">
            Client Saved Projects ({initialAllProjects.length})
          </h3>
          {initialAllProjects.length === 0 ? (
            <p className="text-xs text-charcoal-slate">No projects saved yet.</p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {initialAllProjects.map((proj) => (
                <div
                  key={String(proj.id)}
                  className="rounded-xl border border-charcoal/10 bg-alabaster p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-charcoal">
                      {String(proj.title)} ({String(proj.plot_size_label)})
                    </span>
                    <span className="font-semibold text-emerald-700">
                      {formatPKR(Number(proj.total_budget_pkr))}
                    </span>
                  </div>
                  <p className="mt-1 text-charcoal-slate">
                    Client: {String(proj.owner_name)} ({String(proj.owner_email)}) •{' '}
                    {String(proj.society_area || proj.city)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
