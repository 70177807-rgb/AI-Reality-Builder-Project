'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'en' | 'ur';

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  t: (en: string, romanUrdu: string) => string;
  realtimePulse: number;
  lastRealtimeChannel: string | null;
}

const AppContext = createContext<AppContextValue>({
  lang: 'en',
  setLang: () => {},
  t: (en) => en,
  realtimePulse: 0,
  lastRealtimeChannel: null,
});

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>('en');
  const [realtimePulse, setRealtimePulse] = useState(0);
  const [lastRealtimeChannel, setLastRealtimeChannel] = useState<string | null>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('arb_lang');
    if (saved === 'en' || saved === 'ur') {
      setLangState(saved);
    }
  }, []);

  useEffect(() => {
    const es = new EventSource('/api/realtime');
    es.onmessage = (evt) => {
      try {
        const data = JSON.parse(evt.data);
        if (data.channel && data.channel !== 'system') {
          setLastRealtimeChannel(data.channel);
          setRealtimePulse((p) => p + 1);
        }
      } catch {
        // Ignore malformed SSE payload
      }
    };
    return () => {
      es.close();
    };
  }, []);

  const setLang = (next: Language) => {
    setLangState(next);
    window.localStorage.setItem('arb_lang', next);
  };

  const t = (en: string, romanUrdu: string) => (lang === 'ur' ? romanUrdu : en);

  return (
    <AppContext.Provider
      value={{ lang, setLang, t, realtimePulse, lastRealtimeChannel }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
