'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Building2, Globe, LayoutDashboard, Menu, Shield, Sparkles, X } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

interface NavbarProps {
  user?: {
    full_name: string;
    email: string;
    role: 'user' | 'admin';
  } | null;
}

export function Navbar({ user }: NavbarProps) {
  const { lang, setLang, t } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: '/#how-it-works', label: t('How It Works', 'Kaise Kaam Karta Hai') },
    { href: '/#3d-comparison', label: t('Grey vs Furnished', 'Grey vs Furnished') },
    { href: '/marketplace', label: t('Fantac Marketplace', 'Fantac Furniture') },
    { href: '/calculator', label: t('PKR Cost Calculator', 'PKR Budget') },
    { href: '/lda-approval', label: t('LDA Approval', 'LDA Manzoori') },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-charcoal/10 bg-alabaster/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-gold border border-gold/40 transition-transform group-hover:scale-105">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-xl font-bold tracking-tight text-charcoal leading-none">
              AI Reality Builder
            </span>
            <span className="mt-0.5 block text-[10px] font-medium uppercase tracking-[0.18em] text-charcoal-slate">
              Lahore • Pakistan • PKR
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-xs font-semibold uppercase tracking-wider text-charcoal-muted hover:text-gold-dark transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden sm:flex items-center gap-3">
          <button
            type="button"
            onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
            className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-charcoal hover:border-gold transition-colors"
            title="Toggle English / Roman Urdu"
          >
            <Globe className="h-3.5 w-3.5 text-gold-dark" />
            {lang === 'en' ? 'اردو / Roman' : 'English'}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              {user.role === 'admin' && (
                <Link
                  href="/admin"
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/50 bg-gold/15 px-3.5 py-2 text-xs font-semibold text-charcoal hover:bg-gold/25"
                >
                  <Shield className="h-3.5 w-3.5 text-gold-dark" />
                  CMS
                </Link>
              )}
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-white border border-gold/40 hover:bg-charcoal-soft"
              >
                <LayoutDashboard className="h-3.5 w-3.5 text-gold" />
                {t('Studio Dashboard', 'Mera Dashboard')}
              </Link>
            </div>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-charcoal hover:text-gold-dark"
              >
                {t('Sign In', 'Login')}
              </Link>
              <Link
                href="/projects/new"
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-xs font-semibold text-white border border-gold/40 hover:bg-charcoal-soft"
              >
                <Sparkles className="h-3.5 w-3.5 text-gold" />
                {t('Start Designing', 'Design Shuru Karein')}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden rounded-xl border border-charcoal/15 bg-white p-2 text-charcoal"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-charcoal/10 bg-white px-4 py-5 space-y-3">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block rounded-lg px-3 py-2 text-sm font-semibold text-charcoal hover:bg-ivory"
            >
              {item.label}
            </Link>
          ))}
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-charcoal/10">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="rounded-full border border-charcoal/15 px-3.5 py-1.5 text-xs font-semibold"
            >
              {lang === 'en' ? 'Roman Urdu / اردو' : 'English'}
            </button>
            {user ? (
              <Link
                href="/dashboard"
                className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-white"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="rounded-full border border-charcoal/20 px-4 py-2 text-xs font-semibold"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/register"
                  className="rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-white"
                >
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
