'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, CheckCircle2, Lock, Mail, ShieldCheck } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function LoginPage() {
  const router = useRouter();
  const { lang, setLang, t } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Network error while connecting to authentication service.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="relative isolate min-h-screen flex flex-col justify-between px-4 py-8 sm:px-8 bg-cover bg-center"
      style={{ backgroundImage: "url('/images/luxury-hero-villa.jpg')" }}
    >
      <div className="absolute inset-0 -z-10 bg-charcoal/75 backdrop-blur-[2px]" />
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-charcoal text-gold border border-gold/40">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <span className="block font-serif text-xl font-bold tracking-tight text-white">
              AI Reality Builder
            </span>
            <span className="block text-[10px] uppercase tracking-[0.2em] text-gold-light">
              Pakistan PropTech Studio • PKR
            </span>
          </div>
        </Link>

        <button
          type="button"
          onClick={() => setLang(lang === 'en' ? 'ur' : 'en')}
          className="rounded-full border border-charcoal/15 bg-white px-4 py-1.5 text-xs font-medium text-charcoal hover:border-gold"
        >
          {lang === 'en' ? 'Roman Urdu / اردو' : 'Switch to English'}
        </button>
      </div>

      <div className="mx-auto my-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-luxury lg:grid-cols-12">
        <div className="bg-charcoal p-8 text-white sm:p-12 lg:col-span-5 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-gold-light">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t('Encrypted Client Portal', 'Mehfooz Client Portal')}
            </span>
            <h1 className="mt-6 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              {t(
                'Welcome back to your architectural workspace.',
                'Apne Dream Home Studio mein khush aamdeed.'
              )}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {t(
                'Access your saved Lahore & Pakistan plot configurations, 3D grey-to-furnished previews, live PKR cost breakdowns, and direct Fantac Furniture & Architect quotations.',
                'Apne plot designs, 3D walkthroughs, PKR budget aur Fantac Furniture shopping lists aik jagah manage karein.'
              )}
            </p>
          </div>

          <div className="mt-10 space-y-3 border-t border-white/10 pt-6 text-xs text-white/75">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              <span>Private row-level project isolation per client</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              <span>Live Lahore PKR material rates & Fantac catalog sync</span>
            </div>
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-gold" />
              <span>Direct WhatsApp connect: Architect (03054507020) & LDA (03234424138)</span>
            </div>
          </div>
        </div>

        <div className="p-8 sm:p-12 lg:col-span-7">
          <div className="max-w-md mx-auto">
            <h2 className="font-serif text-2xl font-bold text-charcoal sm:text-3xl">
              {t('Sign In to Account', 'Account Mein Login Karein')}
            </h2>
            <p className="mt-1.5 text-sm text-charcoal-slate">
              {t("Don't have an account yet?", 'Naya account banana chahte hain?')}{' '}
              <Link href="/auth/register" className="font-semibold text-gold-dark hover:underline">
                {t('Create free account', 'Register karein')}
              </Link>
            </p>

            {error && (
              <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                  {t('Email Address', 'Email Address')}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@domain.com"
                    className="input-luxury pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                  {t('Password', 'Password')}
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="input-luxury pl-10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-luxury-primary w-full mt-2"
              >
                {loading
                  ? t('Authenticating...', 'Tasdeeq ho rahi hai...')
                  : t('Sign In to Studio', 'Dashboard Kholain')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-charcoal-slate">
        © {new Date().getFullYear()} AI Reality Builder (airealitybuilder.com) • Your Land. Your Budget. Your Dream Home. Built with AI.
      </p>
    </div>
  );
}
