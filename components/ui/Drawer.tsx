'use client';
import { useId, useState, type ReactNode } from 'react';

export function Drawer({
  title,
  badge,
  open: openProp,
  onOpenChange,
  children,
}: {
  title: ReactNode;
  badge?: string;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
  children: ReactNode;
}) {
  const [inner, setInner] = useState(false);
  const open = openProp ?? inner;
  const id = useId();
  const toggle = () => (onOpenChange ? onOpenChange(!open) : setInner(!open));
  return (
    <>
      <button type="button" className="drawer-toggle" aria-expanded={open} aria-controls={id} onClick={toggle}>
        <span>
          {title} {badge ? <span className="mono" style={{ color: 'var(--accent)' }}>{badge}</span> : null}
        </span>
        <span aria-hidden="true">{open ? '↑' : '↓'}</span>
      </button>
      <div className="drawer-content" id={id} hidden={!open}>
        {children}
      </div>
    </>
  );
}
