'use client';
import { useEffect, useRef, useState } from 'react';
import { readString, writeString } from '@/lib/storage';

const MODES = ['auto', 'light', 'dark'] as const;

export function Header({ soundOn, onSound }: { soundOn: boolean; onSound: (v: boolean) => void }) {
  const [mode, setMode] = useState<(typeof MODES)[number]>('auto');
  const [logo, setLogo] = useState(false);
  const img = useRef<HTMLImageElement>(null);
  useEffect(() => {
    if (img.current?.complete && img.current.naturalWidth > 0) setLogo(true);
  }, []);
  useEffect(() => {
    const m = readString('pigeon-post:theme');
    if (m === 'light' || m === 'dark') setMode(m);
  }, []);
  useEffect(() => {
    const r = document.documentElement;
    if (mode === 'auto') r.removeAttribute('data-theme');
    else r.setAttribute('data-theme', mode);
  }, [mode]);
  const cap = mode;
  return (
    <header className="top">
      <div className={`logo-slot${logo ? ' has-img' : ''}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={img} src="/assets/logo.png" alt="Pigeon Post logo" onLoad={() => setLogo(true)} style={logo ? undefined : { display: 'none' }} />
        {!logo && <span>Logo</span>}
      </div>
      <div className="brand-copy">
        <h1>Pigeon Post</h1>
        <p className="lbl">Letters to yourself</p>
      </div>
      <div className="top-actions">
        <button type="button" className="theme-btn" aria-label="Change colour theme" onClick={() => { const n = MODES[(MODES.indexOf(mode) + 1) % 3]; writeString('pigeon-post:theme', n); setMode(n); }}>
          theme: {cap}
        </button>
        <button type="button" className="sound-btn" aria-pressed={soundOn} aria-label="Toggle seal sound" onClick={() => onSound(!soundOn)}>
          sound: {soundOn ? 'on' : 'off'}
        </button>
      </div>
    </header>
  );
}
