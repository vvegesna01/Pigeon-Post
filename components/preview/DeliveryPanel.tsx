'use client';
import type { Entry } from '@/lib/entry';

export type DeliveryPanelProps = { entry: Entry; subject: string; filled: boolean; soundOn: boolean; say: (m: string) => void };

export function DeliveryPanel(_props: DeliveryPanelProps) {
  return <section className="po" aria-label="Post your letter"><p className="hint">Delivery arrives in the next commit.</p></section>;
}
