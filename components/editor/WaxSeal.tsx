'use client';
import type { ReactNode } from 'react';

/** Minimal ink-stamp button inspired by hand-drawn paper-and-ink stationery. */
export function WaxSeal({ sealed, disabled, onPress, label }: { sealed: boolean; disabled?: boolean; onPress: () => void; label?: ReactNode }) {
  return (
    <button type="button" className={`seal${sealed ? ' is-sealed' : ''}`} disabled={disabled} onClick={onPress} aria-describedby="poMsg">
      <svg className="seal-ring" viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M50 4 C64 3, 79 9, 88 20 C97 31, 98 48, 95 62 C92 77, 81 90, 66 94 C50 98, 33 95, 20 86 C8 76, 3 59, 5 43 C7 27, 17 13, 32 7 C38 5, 44 4, 50 4 Z"
          fill={sealed ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="50" cy="50" r="39" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 3" opacity={sealed ? '0' : '0.45'} />
      </svg>
      <span className="seal-label">{label ?? (sealed ? <>sealed<br />✓</> : <>seal<br />&amp; copy</>)}</span>
    </button>
  );
}
