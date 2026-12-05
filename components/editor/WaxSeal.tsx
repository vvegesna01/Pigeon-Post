'use client';
import type { ReactNode } from 'react';

/** The pressable wax-seal button from the kraft "post" panel. */
export function WaxSeal({ sealed, disabled, onPress, label }: { sealed: boolean; disabled?: boolean; onPress: () => void; label?: ReactNode }) {
  return (
    <button type="button" className={`seal${sealed ? ' is-sealed' : ''}`} disabled={disabled} onClick={onPress} aria-describedby="poMsg">
      <span>{label ?? (sealed ? 'Sealed' : <>Seal<br />&amp; copy</>)}</span>
    </button>
  );
}
