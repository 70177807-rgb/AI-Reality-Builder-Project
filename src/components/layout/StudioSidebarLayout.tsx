'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Box,
  Building2,
  Calculator,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  FolderKanban,
  Globe,
  HardHat,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  Paintbrush,
  PlusCircle,
  Settings,
  Shield,
  ShoppingBag,
  Sliders,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export interface SidebarUser {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: 'user' | 'admin';
}

const STUDIO_NAV_GROUPS = [
  {
    group: 'Core Workspace',
    items: [
      { href: '/dashboard', label: 'User Dashboard', icon: LayoutDashboard, badge: 'Live' },
      { href: '/projects/new', label: 'Create New Project', icon: PlusCircle, badge: 'Wizard' },
      { href: '/projects', label: 'My Saved Projects', icon: FolderKanban, badge: 'SQL' },
    ],
  },
  {
    group: '3-Step Plot Wizard',
    items: [
      { href: '/projects/land', label: 'Land Information & Map', icon: Compass, badge: 'GPS Map' },
      { href: '/projects/requirements', label: 'Home Requirements', icon: ListChecks, badge: 'Voice AI' },
      { href: '/projects/budget', label: 'Budget Planner (PKR)', icon: Wallet, badge: 'PKR' },
    ],
  },
  {
    group: 'AI & 3D Studios',
    items: [
      { href: '/studio/architecture', label: 'AI Architecture Studio', icon: Building2, badge: '3 Plans' },
      { href: '/studio/grey-structure', label: 'Grey Structure Studio', icon: HardHat, badge: 'BOQ+Solar' },
      { href: '/studio/interior', label: 'Interior Design Studio', icon: Paintbrush, badge: 'Rooms' },
      { href: '/studio/3d-viewer', label: '3D Home Viewer', icon: Box, badge: '3D Walk' },
      { href: '/studio/customization', label: 'Customization Studio', icon: Sliders, badge: 'AI Diff' },
    ],
  },
  {
    group: 'Marketplace & Approvals',
    items: [
      { href: '/marketplace', label: 'Fantac Marketplace', icon: ShoppingBag, badge: '68 SKUs' },
      { href: '/calculator', label: 'Cost Calculator', icon: Calculator, badge: '11-Cat' },
      { href: '/lda-approval', label: 'LDA Approval Assistant', icon: FileCheck2, badge: 'LDA' },
      { href: '/reports', label: 'Project Reports (PDF)', icon: FileSpreadsheet, badge: 'PDF' },
    ],
  },
  {
    group: 'Account & Governance',
    items: [
      { href: '/profile', label: 'User Profile', icon: User, badge: '' },
      { href: '/settings', label: 'Settings', icon: Settings, badge: '' },
      { href: '/admin', label: 'Admin Rate & Contact CMS', icon: Shield, badge: 'CMS' },
    ],
  },
];

export function StudioSidebarLayout({
  user,
  title,
  subtitle,
  children,
}: {
  user: SidebarUser | null;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { lang, setLang } = useApp();
  const [mobileSidebar, setMobileSidebar] = useState(false);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-alabaster flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-charcoal text-white border-r border-white/10">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-gold border border-gold/40">
              <Home className="h-4 w-4" />
            </div>
            <div>
              <span className="block font-serif text-lg font-bold leading-none">
                AI Reality Builder
              </span>
              <span className="mt-0.5 block text-[10px] uppercase tracking-[0.18em] text-gold-light">
                Studio Portal • PKR
              </span>
            </div>
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
          {STUDIO_NAV_GROUPS.map((grp) => (
            <div key={grp.group}>
              <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">
                {grp.group}
              </p>
              <div className="mt-1.5 space-y-0.5">
                {grp.items.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                        active
                          ? 'bg-gold text-charcoal font-semibold shadow-sm'
                          : 'text-white/75 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <item.icon className="h-4 w-4 shrink-0" />
                        {item.label}
                      </span>
                      {item.badge && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                            active
                              ? 'bg-charcoal text-gold'
                              : 'bg-white/10 text-gold-light'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-white/10 p-4">
          {user ? (
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-white">
                  {user.full_name}
                </p>
                <p className="truncate text-[10px] text-white/55">
                  {user.email} • {user.role.toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                title="Sign Out"
                className="rounded-lg border border-white/15 p-2 text-white/70 hover:border-red-400 hover:text-red-300"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/auth/login"
              className="block w-full rounded-xl bg-gold py-2.5 text-center text-xs font-semibold text-charcoal"
            >
              Sign In to Save Projects
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileSidebar && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-charcoal text-white flex flex-col h-full p-4 overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <span className="font-serif text-lg font-bold">AI Reality Builder</span>
              <button type="button" onClick={() => setMobileSidebar(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-4 flex-1">
              {STUDIO_NAV_GROUPS.map((grp) => (
                <div key={grp.group}>
                  <p className="text-[10px] uppercase tracking-widest text-white/40 px-2">
                    {grp.group}
                  </p>
                  <div className="mt-1 space-y-1">
                    {grp.items.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileSidebar(false)}
                        className={`flex items-center gap-2 rounded-lg px-2.5 py-2 text-xs ${
                          pathname === item.href
                            ? 'bg-gold text-charcoal font-semibold'
                            : 'text-white/80'
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setMobileSidebar(false)}
          />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-charcoal/10 bg-white/85 backdrop-blur-xl px-4 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebar(true)}
              className="lg:hidden rounded-xl border border-charcoal/15 p-2 text-charcoal"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-serif text-2xl font-bold text-charcoal leading-tight">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-charcoal-slate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-alabaster px-3.5 py-1.5 text-xs font-semibold text-charcoal hover:border-gold"
            >
              <Globe className="h-3.5 w-3.5 text-gold-dark" />
              {lang === 'en' ? 'Roman Urdu' : 'English'}
            </button>
            <Link
              href="/projects/new"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-charcoal px-4 py-2 text-xs font-semibold text-white border border-gold/40 hover:bg-charcoal-soft"
            >
              <PlusCircle className="h-3.5 w-3.5 text-gold" />
              New Project
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
