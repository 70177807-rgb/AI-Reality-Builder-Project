'use client';

import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import type { AuthenticatedUser } from '@/lib/auth';

export function ProfileClient({ user }: { user: AuthenticatedUser }) {
  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone || '');
  const [city, setCity] = useState(user.city || 'Lahore');
  const [area, setArea] = useState(user.area || '');
  const [companyName, setCompanyName] = useState(user.company_name || '');
  const [bio, setBio] = useState(user.bio || '');
  const [preferredLanguage, setPreferredLanguage] = useState<'en' | 'ur'>(
    user.preferred_language || 'en'
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName,
          phone,
          city,
          area,
          companyName,
          bio,
          preferredLanguage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update profile.');
      } else {
        setSaved(true);
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSave}
      className="max-w-2xl rounded-3xl border border-charcoal/15 bg-white p-6 sm:p-8 shadow-sm space-y-4"
    >
      {saved && (
        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          Profile saved to real-time SQL database.
        </div>
      )}
      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
            Email (Verified Login)
          </label>
          <input
            type="email"
            disabled
            value={user.email}
            className="input-luxury bg-alabaster text-charcoal-slate"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
            WhatsApp / Phone Number
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
            Primary City
          </label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
            Target Society / Sector
          </label>
          <input
            type="text"
            value={area}
            onChange={(e) => setArea(e.target.value)}
            placeholder="DHA Phase 6, Gulberg..."
            className="input-luxury"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
            Preferred Language
          </label>
          <select
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value as 'en' | 'ur')}
            className="input-luxury"
          >
            <option value="en">English (Primary)</option>
            <option value="ur">Roman Urdu / اردو</option>
          </select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-charcoal-slate">
          Architectural Preferences / Notes
        </label>
        <textarea
          rows={3}
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          placeholder="Describe your family size, style preferences, or target construction timeline..."
          className="input-luxury"
        />
      </div>

      <button type="submit" disabled={saving} className="btn-luxury-primary !py-2.5 !px-6 !text-xs">
        <Save className="h-4 w-4 text-gold" />
        {saving ? 'Saving...' : 'Update Client Profile'}
      </button>
    </form>
  );
}
