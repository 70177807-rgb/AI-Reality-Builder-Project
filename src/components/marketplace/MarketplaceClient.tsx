'use client';

import React, { useMemo, useState } from 'react';
import { Instagram, MapPin, Search, ShoppingBag } from 'lucide-react';
import {
  FantacProductCard,
  type FantacProductRecord,
} from '@/components/marketplace/FantacProductCard';
import { formatPKR } from '@/lib/utils';

export function MarketplaceClient({
  vendor,
  products,
}: {
  vendor: Record<string, unknown> | undefined;
  products: FantacProductRecord[];
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [maxPrice, setMaxPrice] = useState<number>(2000000);
  const [shortlist, setShortlist] = useState<FantacProductRecord[]>([]);

  const categories = useMemo(() => {
    const s = new Set<string>(['All']);
    for (const p of products) s.add(p.category);
    return Array.from(s);
  }, [products]);

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (category !== 'All' && p.category !== category) return false;
      if (p.price_pkr_min > maxPrice) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const hit =
          p.name.toLowerCase().includes(q) ||
          p.room_tag.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [products, category, maxPrice, search]);

  const shortlistTotal = shortlist.reduce((acc, item) => acc + item.price_pkr_min, 0);

  return (
    <div className="space-y-6">
      {/* Verified Vendor Showroom Header */}
      <div className="rounded-3xl border border-gold/40 bg-charcoal p-6 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-widest text-gold-light">
            100% Verified Pakistani Furniture Catalog • Zero Fabricated SKUs
          </span>
          <h2 className="mt-1 font-serif text-3xl font-bold">
            {String(vendor?.name || 'Fantac Furniture')}
          </h2>
          <p className="mt-1.5 flex items-center gap-1.5 text-xs text-white/75">
            <MapPin className="h-4 w-4 text-gold shrink-0" />
            {String(vendor?.address || 'Bedian Road, Near Phase 6, DHA, Lahore Cantt.')} • Sales Contact:{' '}
            <strong className="text-white">{String(vendor?.sales_contact_name || 'Miss Sumbal')}</strong>
          </p>
          <p className="mt-2 text-[11px] text-white/65 max-w-3xl">
            {String(vendor?.payment_terms)} {String(vendor?.pricing_notes)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={String(vendor?.instagram_url || 'https://www.instagram.com/w.fantacofficial/')}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-xs font-semibold text-charcoal hover:bg-gold-light"
          >
            <Instagram className="h-4 w-4" />
            @w.fantacofficial
          </a>
        </div>
      </div>

      {/* Shopping Shortlist Summary Bar */}
      {shortlist.length > 0 && (
        <div className="rounded-2xl border border-gold bg-white p-4 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <ShoppingBag className="h-5 w-5 text-gold-dark" />
            <div className="text-xs">
              <p className="font-bold text-charcoal">
                Project Shopping List: {shortlist.length} items • Est. {formatPKR(shortlistTotal)}
              </p>
              <p className="text-charcoal-slate">
                70% Advance: {formatPKR(shortlistTotal * 0.7)} • 25% Structure: {formatPKR(shortlistTotal * 0.25)} • 5% Delivery: {formatPKR(shortlistTotal * 0.05)}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShortlist([])}
            className="rounded-xl border border-charcoal/15 px-3 py-1.5 text-xs font-semibold text-charcoal hover:border-red-400"
          >
            Clear List
          </button>
        </div>
      )}

      {/* Search & Filter Bar */}
      <div className="rounded-2xl border border-charcoal/10 bg-white p-4 grid gap-4 md:grid-cols-12 items-center">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search bedsets, curve sofas, dining tables, bedwalls..."
            className="input-luxury pl-10"
          />
        </div>

        <div className="md:col-span-4">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="input-luxury"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-3">
          <label className="block text-[11px] font-semibold text-charcoal-slate">
            Max Price: {formatPKR(maxPrice)}
          </label>
          <input
            type="range"
            min={30000}
            max={2000000}
            step={25000}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="w-full accent-charcoal mt-1"
          />
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((product) => (
          <FantacProductCard
            key={product.id}
            product={product}
            onSelectForProject={(item) =>
              setShortlist((prev) => [...prev, item])
            }
          />
        ))}
      </div>
    </div>
  );
}
