'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Building2, Lock, Mail, MapPin, Phone, Sparkles, User } from 'lucide-react';
import { useApp } from '@/components/providers/AppProvider';

export default function RegisterPage() {
  const router = useRouter();
  const { lang, setLang, t } = useApp();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('Lahore');
  const [area, setArea] = useState('DHA Phase 6');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          email,
          phone,
          city,
          area,
          preferredLanguage: lang,
          password,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed.');
      } else {
        router.push('/dashboard');
        router.refresh();
      }
    } catch {
      setError('Network error while registering your account.');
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

      <div className="mx-auto my-8 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-charcoal/10 bg-white shadow-luxury lg:grid-cols-12">
        <div className="bg-charcoal p-8 text-white sm:p-12 lg:col-span-5 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-gold/10 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-gold-light">
              <Sparkles className="h-3.5 w-3.5" />
              {t('Begin Your Plot Journey', 'Apne Ghar Ka Aghaz')}
            </span>
            <h1 className="mt-6 font-serif text-3xl font-semibold leading-tight sm:text-4xl">
              “Your Land. Your Budget. Your Dream Home. Built with AI.”
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-white/70">
              {t(
                'Create your client account to save custom 3, 5, 7, 10 Marla & 1 Kanal designs, calculate live Lahore grey-structure & finishing budgets in PKR, and curate real Fantac Furniture ensembles.',
                '3 Marla se 1 Kanal tak apne plot ki 3D planning, PKR cost estimate aur Fantac Furniture selection save karne ke liye account banayein.'
              )}
            </p>
          </div>

          <div className="mt-10 rounded-2xl border border-white/10 bg-white/5 p-4 text-xs text-white/80">
            <p className="font-semibold text-gold-light">Verified Lahore Partner Ecosystem</p>
            <p className="mt-1 text-white/70">
              • Fantac Furniture (Bedian Rd, Near Phase 6, DHA Lahore)
              <br />• Lead Architect Direct WhatsApp: 03054507020
              <br />• LDA Approval Desk Direct WhatsApp: 03234424138
            </p>
          </div>
        </div>

        <div className="p-8 sm:p-12 lg:col-span-7">
          <div className="max-w-lg mx-auto">
            <h2 className="font-serif text-2xl font-bold text-charcoal sm:text-3xl">
              {t('Create Your Client Account', 'Naya Account Banayein')}
            </h2>
            <p className="mt-1.5 text-sm text-charcoal-slate">
              {t('Already registered?', 'Pehle se account mojood hai?')}{' '}
              <Link href="/auth/login" className="font-semibold text-gold-dark hover:underline">
                {t('Sign in here', 'Login karein')}
              </Link>
            </p>

            {error && (
              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                    {t('Full Name', 'Poora Naam')}
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Tariq Mahmood"
                      className="input-luxury pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                    {t('WhatsApp / Mobile (PK)', 'Mobile / WhatsApp Number')}
                  </label>
                  <div className="relative">
                    <Phone className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03001234567"
                      className="input-luxury pl-10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                  {t('Email Address', 'Email Address')}
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@example.com"
                    className="input-luxury pl-10"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                    {t('City', 'Shehar')}
                  </label>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="input-luxury pl-10"
                    >
                      <option value="Lahore">Lahore</option>
                      <option value="Islamabad">Islamabad</option>
                      <option value="Karachi">Karachi</option>
                      <option value="Faisalabad">Faisalabad</option>
                      <option value="Multan">Multan</option>
                      <option value="Gujranwala">Gujranwala</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                    {t('Target Society / Area', 'Society / Area')}
                  </label>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="DHA Phase 6, Bahria Town, Gulberg..."
                    className="input-luxury"
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                    {t('Password (Min 8 chars)', 'Password')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-luxury pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-charcoal-slate">
                    {t('Confirm Password', 'Dobara Password Likhein')}
                  </label>
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-charcoal-slate/60" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="input-luxury pl-10"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn-luxury-primary w-full mt-2"
              >
                {loading
                  ? t('Creating Workspace...', 'Account ban raha hai...')
                  : t('Start Designing My Home', 'Mera Ghar Design Karein')}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-charcoal-slate">
        © {new Date().getFullYear()} AI Reality Builder (airealitybuilder.com) • Encrypted Session & Private Project Storage
      </p>
    </div>
  );
}
