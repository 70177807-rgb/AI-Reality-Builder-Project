import React from 'react';
import Link from 'next/link';
import { Building2, Database, ExternalLink, MapPin, MessageCircle, ShieldCheck } from 'lucide-react';

interface FooterProps {
  dbEngine?: string;
  productCount?: number;
}

export function Footer({ dbEngine = 'Relational SQL Realtime', productCount = 68 }: FooterProps) {
  return (
    <footer className="border-t border-charcoal/10 bg-charcoal text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-gold border border-gold/40">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <span className="block font-serif text-xl font-bold">AI Reality Builder</span>
                <span className="block text-[10px] uppercase tracking-[0.2em] text-gold-light">
                  airealitybuilder.com
                </span>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-white/70">
              “Your Land. Your Budget. Your Dream Home. Built with AI.”
              <br />
              Complete AI-powered architectural planning, 3D visualization, PKR grey-structure estimation, and verified Pakistani furniture curation.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-[11px] text-emerald-300">
              <Database className="h-3.5 w-3.5" />
              <span>{dbEngine} • {productCount} Verified SKUs</span>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Platform Modules
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/75">
              <li><Link href="/dashboard" className="hover:text-gold">Client Studio Dashboard</Link></li>
              <li><Link href="/projects/new" className="hover:text-gold">3-Step Guided Plot Wizard</Link></li>
              <li><Link href="/studio/architecture" className="hover:text-gold">AI Architecture Studio</Link></li>
              <li><Link href="/studio/grey-structure" className="hover:text-gold">Grey Structure & Solar Advisory</Link></li>
              <li><Link href="/studio/3d-viewer" className="hover:text-gold">Interactive 3D Home Viewer</Link></li>
              <li><Link href="/marketplace" className="hover:text-gold">Fantac Furniture Marketplace</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Planning & Compliance
            </h3>
            <ul className="mt-4 space-y-2.5 text-xs text-white/75">
              <li><Link href="/calculator" className="hover:text-gold">11-Category PKR Cost Calculator</Link></li>
              <li><Link href="/lda-approval" className="hover:text-gold">LDA, DHA & Bahria Bylaws Assistant</Link></li>
              <li><Link href="/reports" className="hover:text-gold">PDF Project Report Generator</Link></li>
              <li><Link href="/projects" className="hover:text-gold">My Saved Projects</Link></li>
              <li><Link href="/admin" className="hover:text-gold">Live Rate & Contact Admin CMS</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-light">
              Verified Lahore Partners
            </h3>
            <div className="mt-4 space-y-3 text-xs text-white/75">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <p className="font-semibold text-white">Fantac Furniture Showroom</p>
                <p className="mt-0.5 flex items-start gap-1.5 text-white/65">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-gold mt-0.5" />
                  Bedian Road, Near Phase 6, DHA, Lahore Cantt.
                </p>
                <a
                  href="https://www.instagram.com/w.fantacofficial/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1.5 inline-flex items-center gap-1 text-gold-light hover:underline"
                >
                  @w.fantacofficial <ExternalLink className="h-3 w-3" />
                </a>
              </div>

              <div className="flex flex-col gap-1.5">
                <a
                  href="https://wa.me/923054507020?text=Assalam-o-Alaikum%2C%20I%20am%20inquiring%20from%20AI%20Reality%20Builder%20regarding%20architectural%20design%20consultation."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Lead Architect WhatsApp: 03054507020
                </a>
                <a
                  href="https://wa.me/923234424138?text=Assalam-o-Alaikum%2C%20I%20need%20guidance%20on%20LDA%20building%20plan%20submission%20via%20AI%20Reality%20Builder."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-emerald-300 hover:underline"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  LDA Approval Desk: 03234424138
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-white/55">
          <p className="max-w-3xl">
            <ShieldCheck className="inline h-3.5 w-3.5 text-gold mr-1 -mt-0.5" />
            Engineering & Regulatory Notice: Preliminary architectural concepts, GPS pins, and PKR material cost ranges do not replace an official site survey, PEC-registered structural engineer verification, or certified LDA/DHA building plan approval.
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} AI Reality Builder • SSL Ready</p>
        </div>
      </div>
    </footer>
  );
}
