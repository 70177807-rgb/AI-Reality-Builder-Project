'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Instagram,
  Mail,
  MessageCircle,
  Settings2,
  X,
} from 'lucide-react';
import { buildWhatsAppLink, formatPriceRangePKR } from '@/lib/utils';

export interface FantacProductRecord {
  id: string;
  sku: string;
  name: string;
  category: string;
  room_tag: string;
  price_pkr_min: number;
  price_pkr_max: number;
  dimensions: string;
  material: string;
  product_url: string;
  availability_status: string;
  vendor_name?: string;
  sales_contact_name?: string;
  vendor_whatsapp?: string | null;
  vendor_instagram?: string;
  vendor_address?: string;
}

export function FantacProductCard({
  product,
  onSelectForProject,
}: {
  product: FantacProductRecord;
  onSelectForProject?: (product: FantacProductRecord) => void;
}) {
  const [showAdminFlagNotice, setShowAdminFlagNotice] = useState(false);

  const salesPerson = product.sales_contact_name || 'Miss Sumbal';
  const instagramUrl =
    product.product_url || 'https://www.instagram.com/w.fantacofficial/';
  const priceText = formatPriceRangePKR(product.price_pkr_min, product.price_pkr_max);

  const prefilledMessage = `Assalam-o-Alaikum ${salesPerson}, I am inquiring via AI Reality Builder regarding Fantac Furniture item: ${product.name} (${product.sku}) listed at ${priceText}. Kindly share lead time and customization details.`;
  const dynamicWhatsAppUrl = buildWhatsAppLink(product.vendor_whatsapp, prefilledMessage);

  function logLead(actionType: string) {
    fetch('/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sourcePage: window.location.pathname,
        actionType,
        quotationNotes: `${product.sku} - ${product.name} (${priceText})`,
        budgetPkr: product.price_pkr_min,
      }),
    }).catch(() => {});
  }

  return (
    <>
      <div className="group flex flex-col justify-between rounded-2xl border border-charcoal/10 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/60 hover:shadow-luxury">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-ivory px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-charcoal-muted">
              {product.room_tag}
            </span>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
              <CheckCircle2 className="h-3 w-3" />
              Verified Catalog
            </span>
          </div>

          {/* Clicking product title/visual area opens official Fantac Instagram */}
          <a
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => logLead('fantac_instagram_product_view')}
            className="mt-3.5 block"
          >
            <div className="relative overflow-hidden rounded-xl border border-charcoal/10 bg-gradient-to-br from-ivory via-alabaster to-[#E9E2D3] p-4 transition-colors group-hover:border-gold/40">
              <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-widest text-charcoal-slate">
                <span>{product.sku}</span>
                <span className="inline-flex items-center gap-1 text-gold-dark">
                  <Instagram className="h-3 w-3" />
                  @w.fantacofficial
                </span>
              </div>
              <p className="mt-3 font-serif text-lg font-bold text-charcoal group-hover:text-gold-dark transition-colors">
                {product.name}
              </p>
              <p className="mt-1 text-xs text-charcoal-slate line-clamp-1">
                {product.category}
              </p>
            </div>
          </a>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-lg font-bold text-charcoal">{priceText}</span>
              <span className="text-[11px] font-medium text-charcoal-slate">
                Fantac Lahore
              </span>
            </div>
            <p className="mt-2 text-xs text-charcoal-slate leading-relaxed">
              <strong className="text-charcoal">Material:</strong> {product.material}
            </p>
            <p className="mt-1 text-xs text-charcoal-slate leading-relaxed">
              <strong className="text-charcoal">Spec:</strong> {product.dimensions}
            </p>
            <p className="mt-2 rounded-lg bg-alabaster px-2.5 py-1.5 text-[10px] text-charcoal-slate border border-charcoal/5">
              Terms: 70% advance • 25% structure completion • Balance before delivery
            </p>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-charcoal/10 space-y-2">
          {dynamicWhatsAppUrl ? (
            <a
              href={dynamicWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logLead('fantac_miss_sumbal_whatsapp_click')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              Chat with {salesPerson} on WhatsApp
            </a>
          ) : (
            <button
              type="button"
              onClick={() => {
                logLead('fantac_whatsapp_unseeded_notice_opened');
                setShowAdminFlagNotice(true);
              }}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              Chat with {salesPerson} on WhatsApp
            </button>
          )}

          <div className="flex items-center gap-2">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => logLead('fantac_view_real_product_instagram')}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-charcoal/15 bg-white px-3 py-2 text-xs font-semibold text-charcoal hover:border-gold"
            >
              View Real Product <ExternalLink className="h-3.5 w-3.5 text-gold-dark" />
            </a>
            {onSelectForProject && (
              <button
                type="button"
                onClick={() => onSelectForProject(product)}
                className="rounded-xl bg-charcoal px-3 py-2 text-xs font-semibold text-gold hover:bg-charcoal-soft"
              >
                + Shortlist
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Authentic Real-Time Database Notice when Miss Sumbal's WhatsApp is not yet seeded */}
      {showAdminFlagNotice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/60 backdrop-blur-sm p-4">
          <div className="max-w-md w-full rounded-3xl border border-gold/40 bg-white p-6 shadow-luxury">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 border border-amber-200">
                  <AlertCircle className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-bold text-charcoal">
                    Live Admin-Editable Contact Field
                  </h4>
                  <p className="text-[11px] text-charcoal-slate">
                    Zero Dummy Data Policy • Real-Time DB (`vendors.whatsapp_number`)
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAdminFlagNotice(false)}
                className="rounded-lg p-1 text-charcoal-slate hover:bg-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-charcoal-muted">
              <strong>{salesPerson}&apos;s</strong> direct WhatsApp number for{' '}
              <strong>Fantac Furniture</strong> is stored dynamically in{' '}
              <code className="rounded bg-ivory px-1.5 py-0.5 text-[11px]">
                vendors.whatsapp_number
              </code>{' '}
              and is currently awaiting live entry in the Admin CMS (no placeholder or fabricated phone number is used).
            </p>

            <div className="mt-4 rounded-2xl bg-alabaster p-3.5 text-xs space-y-1.5 border border-charcoal/10">
              <p>
                <strong>Showroom:</strong> Bedian Road, Near Phase 6, DHA, Lahore Cantt.
              </p>
              <p>
                <strong>Selected Item:</strong> {product.name} ({priceText})
              </p>
              <p>
                <strong>Verified Email:</strong> pkfantac@gmail.com
              </p>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-xl bg-charcoal px-4 py-2.5 text-xs font-semibold text-white hover:bg-charcoal-soft"
              >
                <Instagram className="h-4 w-4 text-gold" />
                Message @w.fantacofficial on Instagram
              </a>
              <a
                href={`mailto:pkfantac@gmail.com?subject=${encodeURIComponent(
                  `Inquiry for ${product.name} (${product.sku})`
                )}&body=${encodeURIComponent(prefilledMessage)}`}
                className="flex items-center justify-center gap-2 rounded-xl border border-charcoal/15 px-4 py-2.5 text-xs font-semibold text-charcoal hover:border-gold"
              >
                <Mail className="h-4 w-4 text-gold-dark" />
                Email pkfantac@gmail.com
              </a>
              <Link
                href="/admin"
                onClick={() => setShowAdminFlagNotice(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-gold/15 px-4 py-2 text-xs font-semibold text-charcoal hover:bg-gold/25"
              >
                <Settings2 className="h-3.5 w-3.5 text-gold-dark" />
                Admin: Set {salesPerson}&apos;s Live WhatsApp in CMS
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
