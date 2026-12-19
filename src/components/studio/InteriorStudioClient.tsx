'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Paintbrush,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { buildWhatsAppLink, formatPKR, formatPKRCompact } from '@/lib/utils';

interface RoomPackage {
  roomKey: string;
  roomName: string;
  wallPalette: { name: string; hexPrimary: string; hexAccent: string };
  aiConcepts: string[];
  verifiedProducts: Array<Record<string, unknown>>;
  roomFurnitureTotalPkr: number;
}

export function InteriorStudioClient({
  userProjects,
  vendor,
  roomPackages,
}: {
  userProjects: Array<Record<string, unknown>>;
  vendor: Record<string, unknown> | undefined;
  roomPackages: RoomPackage[];
}) {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    userProjects[0] ? String(userProjects[0].id) : ''
  );
  const [activeRoomIdx, setActiveRoomIdx] = useState(0);
  const [fabricChoice, setFabricChoice] = useState('Alabaster Bouclé (Base Rs. 1,000)');
  const [surfaceChoice, setSurfaceChoice] = useState('Seasoned Walnut & Marble Base (Rs. 1,500/sqft)');
  const [swappedSkus, setSwappedSkus] = useState<Record<string, Record<string, unknown>>>({});

  const [dbShoppingList, setDbShoppingList] = useState<Array<Record<string, unknown>>>([]);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const currentRoom = roomPackages[activeRoomIdx] || roomPackages[0];
  const salesPerson = String(vendor?.sales_contact_name || 'Miss Sumbal');
  const vendorWhatsapp = (vendor?.whatsapp_number as string | null) ?? null;

  async function loadProjectShoppingList(projId: string) {
    if (!projId) return;
    const res = await fetch(`/api/projects/${encodeURIComponent(projId)}`);
    if (res.ok) {
      const data = await res.json();
      setDbShoppingList(data.shoppingList || []);
    }
  }

  useEffect(() => {
    if (selectedProjectId) {
      loadProjectShoppingList(selectedProjectId);
    }
  }, [selectedProjectId]);

  async function handleAddProductToProjectList(prod: Record<string, unknown>) {
    if (!selectedProjectId) {
      setStatusNote('Create or select a saved project first to persist items into your SQL Shopping List.');
      return;
    }
    const res = await fetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section: 'shopping_list_add',
        productId: prod.id,
        quantity: 1,
        roomAssigned: currentRoom.roomName,
        customFinishNote: `${fabricChoice} • ${surfaceChoice}`,
      }),
    });
    if (res.ok) {
      setStatusNote(`Added "${String(prod.name)}" to your persistent SQL Project Shopping List.`);
      loadProjectShoppingList(selectedProjectId);
    }
  }

  async function handleRemoveShoppingItem(itemId: string) {
    if (!selectedProjectId) return;
    const res = await fetch(`/api/projects/${encodeURIComponent(selectedProjectId)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        section: 'shopping_list_remove',
        itemId,
      }),
    });
    if (res.ok) {
      loadProjectShoppingList(selectedProjectId);
    }
  }

  const totalShoppingPkr = dbShoppingList.reduce(
    (sum, item) => sum + Number(item.price_pkr_min || 0) * Number(item.quantity || 1),
    0
  );

  const shoppingListWaText = `Assalam-o-Alaikum ${salesPerson}, sharing my Fantac Furniture shopping list from AI Reality Builder (${dbShoppingList.length} items, Total ${formatPKR(
    totalShoppingPkr
  )}):
${dbShoppingList
  .map(
    (it, i) =>
      `${i + 1}. ${String(it.name)} (${String(it.sku)}) - ${formatPKR(
        Number(it.price_pkr_min)
      )} [${String(it.room_assigned)}]`
  )
  .join('\n')}
Kindly share formal quotation under 70% / 25% / balance terms.`;

  const bulkWhatsAppUrl = buildWhatsAppLink(vendorWhatsapp, shoppingListWaText);

  return (
    <div className="space-y-6">
      {/* Top Project & Custom Finish Selector */}
      <div className="rounded-3xl border border-charcoal/15 bg-white p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4">
            {userProjects.length > 0 ? (
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                  Target Project for Shopping List
                </label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="input-luxury mt-1 min-w-[240px] font-semibold"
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
                Exploring Room Interior Studio •{' '}
                <Link href="/projects/new" className="font-bold text-gold-dark underline">
                  Create a Project
                </Link>{' '}
                to save a persistent shopping list.
              </p>
            )}

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                Customize Upholstery Fabric Colour
              </label>
              <select
                value={fabricChoice}
                onChange={(e) => setFabricChoice(e.target.value)}
                className="input-luxury mt-1"
              >
                <option>Alabaster Bouclé (Base Rs. 1,000)</option>
                <option>Warm Taupe Velvet (Base Rs. 1,000)</option>
                <option>Olive Sage Textured Linen (Base Rs. 1,000)</option>
                <option>Charcoal Architectural Weave (Base Rs. 1,000)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-wider text-charcoal-slate">
                Customize Timber / Marble Surface
              </label>
              <select
                value={surfaceChoice}
                onChange={(e) => setSurfaceChoice(e.target.value)}
                className="input-luxury mt-1"
              >
                <option>Seasoned Walnut & Marble Base (Rs. 1,500/sqft)</option>
                <option>Smoked Oak & Travertine Stone</option>
                <option>Natural Ash Veneer & Brushed Brass</option>
              </select>
            </div>
          </div>
        </div>

        {statusNote && (
          <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {statusNote}
          </div>
        )}
      </div>

      {/* Room Navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {roomPackages.map((rm, idx) => (
          <button
            key={rm.roomKey}
            type="button"
            onClick={() => setActiveRoomIdx(idx)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              activeRoomIdx === idx
                ? 'bg-charcoal text-gold border border-gold/40'
                : 'bg-white text-charcoal border border-charcoal/10 hover:border-gold'
            }`}
          >
            {rm.roomName}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Left: Room AI Interior Design Concept + Verified Fantac Ensembles */}
        <div className="lg:col-span-8 space-y-5">
          {/* AI Interior Architectural Specification Card (Clearly Differentiated from Real Catalog SKUs!) */}
          <div className="rounded-3xl border border-charcoal/15 bg-white p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-ivory px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                  <Sparkles className="h-3 w-3" />
                  AI Interior Architectural Specification Concept
                </span>
                <h2 className="mt-2 font-serif text-2xl font-bold text-charcoal">
                  {currentRoom.roomName}
                </h2>
              </div>

              <div className="flex items-center gap-2 rounded-2xl border border-charcoal/10 bg-alabaster px-3.5 py-2 text-xs">
                <span
                  className="h-5 w-5 rounded-full border border-charcoal/20"
                  style={{ backgroundColor: currentRoom.wallPalette.hexPrimary }}
                />
                <span
                  className="h-5 w-5 rounded-full border border-charcoal/20"
                  style={{ backgroundColor: currentRoom.wallPalette.hexAccent }}
                />
                <span className="font-semibold text-charcoal">
                  {currentRoom.wallPalette.name}
                </span>
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-3">
              {currentRoom.aiConcepts.map((concept) => (
                <div
                  key={concept}
                  className="rounded-2xl bg-alabaster p-3.5 text-xs text-charcoal-muted border border-charcoal/5"
                >
                  <Paintbrush className="h-3.5 w-3.5 text-gold-dark mb-1.5" />
                  {concept}
                </div>
              ))}
            </div>
          </div>

          {/* Verified Fantac Marketplace Products Assigned to This Room */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-xl font-bold text-charcoal">
                Verified Fantac Furniture & Wall Treatments for {currentRoom.roomName}
              </h3>
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-[10px] font-bold text-emerald-900">
                100% REAL FANTAC CATALOG SKUS
              </span>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {currentRoom.verifiedProducts.map((rawProd) => {
                const origSku = String(rawProd.sku);
                const activeProd = swappedSkus[origSku] || rawProd;
                const cheaper = rawProd.cheaperAlternative as
                  | {
                      id: string;
                      sku: string;
                      name: string;
                      price_pkr_min: number;
                      savings_pkr: number;
                    }
                  | null;
                const isSwapped = Boolean(swappedSkus[origSku]);

                return (
                  <div
                    key={origSku}
                    className="rounded-2xl border border-charcoal/15 bg-white p-5 flex flex-col justify-between shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between text-[10px] font-bold">
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-emerald-800">
                          VERIFIED FANTAC SKU • {String(activeProd.sku)}
                        </span>
                        <a
                          href={String(
                            activeProd.product_url ||
                              'https://www.instagram.com/w.fantacofficial/'
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-gold-dark hover:underline"
                        >
                          @w.fantacofficial <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>

                      <h4 className="mt-3 font-serif text-lg font-bold text-charcoal">
                        {String(activeProd.name)}
                      </h4>
                      <p className="mt-1 text-base font-bold text-charcoal">
                        {formatPKR(Number(activeProd.price_pkr_min))}
                      </p>
                      <p className="mt-1.5 text-xs text-charcoal-slate">
                        Finish: <strong>{fabricChoice}</strong>
                      </p>

                      {/* Cheaper Verified Fantac Alternative Recommender */}
                      {cheaper && !isSwapped && (
                        <div className="mt-3 rounded-xl border border-gold/40 bg-ivory/70 p-3 text-xs">
                          <p className="font-semibold text-charcoal flex items-center gap-1">
                            <ArrowDownRight className="h-3.5 w-3.5 text-emerald-700" />
                            Cheaper Fantac Alternative (-{formatPKRCompact(cheaper.savings_pkr)})
                          </p>
                          <p className="text-[11px] text-charcoal-muted mt-0.5">
                            {cheaper.name} ({formatPKR(cheaper.price_pkr_min)})
                          </p>
                          <button
                            type="button"
                            onClick={() =>
                              setSwappedSkus((prev) => ({
                                ...prev,
                                [origSku]: {
                                  ...rawProd,
                                  id: cheaper.id,
                                  sku: cheaper.sku,
                                  name: cheaper.name,
                                  price_pkr_min: cheaper.price_pkr_min,
                                },
                              }))
                            }
                            className="mt-2 rounded-lg bg-charcoal px-2.5 py-1 text-[11px] font-semibold text-gold"
                          >
                            Swap to Cheaper SKU
                          </button>
                        </div>
                      )}

                      {isSwapped && (
                        <button
                          type="button"
                          onClick={() =>
                            setSwappedSkus((prev) => {
                              const clone = { ...prev };
                              delete clone[origSku];
                              return clone;
                            })
                          }
                          className="mt-2 text-[11px] font-semibold text-gold-dark underline"
                        >
                          Restore Original Premium Item
                        </button>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-charcoal/10 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleAddProductToProjectList(activeProd)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-charcoal px-3 py-2.5 text-xs font-semibold text-white hover:bg-charcoal-soft"
                      >
                        <Plus className="h-3.5 w-3.5 text-gold" />
                        Add to Project Shopping List
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Persistent SQL Project Shopping List & Miss Sumbal Direct WhatsApp */}
        <div className="lg:col-span-4 rounded-3xl border border-gold/45 bg-charcoal p-6 text-white shadow-luxury space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-gold" />
              <h3 className="font-serif text-xl font-bold">
                Project Shopping List (SQL)
              </h3>
            </div>
            <span className="rounded-full bg-gold px-2.5 py-0.5 text-xs font-bold text-charcoal">
              {dbShoppingList.length}
            </span>
          </div>

          {dbShoppingList.length === 0 ? (
            <p className="text-xs text-white/70 leading-relaxed">
              Click <strong>&ldquo;Add to Project Shopping List&rdquo;</strong> on any verified Fantac item to build your persistent move-in furniture & wall mural order.
            </p>
          ) : (
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {dbShoppingList.map((item) => (
                <div
                  key={String(item.id)}
                  className="rounded-2xl border border-white/10 bg-white/5 p-3 text-xs flex items-start justify-between gap-2"
                >
                  <div>
                    <p className="font-bold text-white">{String(item.name)}</p>
                    <p className="text-[11px] text-gold-light">
                      {formatPKR(Number(item.price_pkr_min))} • {String(item.room_assigned)}
                    </p>
                    <p className="text-[10px] text-white/60 mt-0.5">
                      {String(item.custom_finish_note)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveShoppingItem(String(item.id))}
                    className="rounded-lg p-1 text-white/50 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-white/70">Total Fantac Order:</span>
              <strong className="text-sm text-gold-light">
                {formatPKR(totalShoppingPkr)}
              </strong>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-white/60">70% Order Advance:</span>
              <span>{formatPKR(Math.round(totalShoppingPkr * 0.7))}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-white/60">25% Structure Completion:</span>
              <span>{formatPKR(Math.round(totalShoppingPkr * 0.25))}</span>
            </div>
            <div className="flex justify-between text-[11px]">
              <span className="text-white/60">5% Pre-Delivery Balance:</span>
              <span>{formatPKR(Math.round(totalShoppingPkr * 0.05))}</span>
            </div>
          </div>

          {bulkWhatsAppUrl ? (
            <a
              href={bulkWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-500"
            >
              <MessageCircle className="h-4 w-4" />
              Send Shopping List to {salesPerson} on WhatsApp
            </a>
          ) : (
            <div className="space-y-2">
              <Link
                href="/admin"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 px-4 py-3 text-xs font-bold text-white hover:bg-emerald-600"
              >
                <MessageCircle className="h-4 w-4" />
                Chat with {salesPerson} (Set Live Number in CMS)
              </Link>
              <p className="text-[10px] text-white/60 text-center">
                {salesPerson}&apos;s live WhatsApp is an Admin-Editable Real-Time DB field (`vendors.whatsapp_number`).
              </p>
            </div>
          )}

          <Link
            href="/marketplace"
            className="block w-full rounded-xl border border-white/20 py-2.5 text-center text-xs font-semibold text-white hover:border-gold"
          >
            Browse All 68 Fantac Marketplace Items →
          </Link>
        </div>
      </div>
    </div>
  );
}
