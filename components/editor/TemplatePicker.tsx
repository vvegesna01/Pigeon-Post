'use client';
import { useLayoutEffect, useRef } from 'react';
import type { Entry } from '@/lib/entry';
import { allThemes, getTheme, type FieldDef } from '@/lib/themes';
import { Drawer } from '../ui/Drawer';

function AreaField({ f, value, onChange }: { f: FieldDef; value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    if (ref.current) {
      ref.current.style.height = 'auto';
      ref.current.style.height = ref.current.scrollHeight + 'px';
    }
  }, [value]);
  return <textarea ref={ref} id={`f-${f.id}`} className="small" rows={3} placeholder={f.ph} value={value} onChange={(e) => onChange(e.target.value)} />;
}

export function TemplatePicker({ entry, onChange }: { entry: Entry; onChange: (p: Partial<Entry>) => void }) {
  const theme = getTheme(entry.tpl);
  const setField = (id: string, v: string) => onChange({ fields: { ...entry.fields, [id]: v } });
  return (
    <Drawer title={<>Template style ({theme.name})</>}>
      <div className="tpls" role="radiogroup" aria-label="Template">
        {allThemes().map((t) => (
          <label className="tpl" key={t.id}>
            <input type="radio" name="tpl" value={t.id} checked={entry.tpl === t.id} onChange={() => onChange({ tpl: t.id })} />
            <span className="tpl-body">
              <span className="sw">
                <i style={{ background: t.colors.outer }} />
                <i style={{ background: t.colors.paper }} />
                <i style={{ background: t.colors.accent }} />
              </span>
              <b>{t.name}</b>
              <span className="d">{t.desc}</span>
            </span>
          </label>
        ))}
      </div>
      {theme.fields.length > 0 && (
        <section style={{ marginTop: 8 }}>
          <h2>Details for {theme.name}</h2>
          <div className="prompts">
            {theme.fields.map((f) => {
              const v = entry.fields[f.id] || '';
              if (f.type === 'check')
                return (
                  <div className="pfield" key={f.id}>
                    <label className="check">
                      <input type="checkbox" id={`f-${f.id}`} checked={v === '1'} onChange={(e) => setField(f.id, e.target.checked ? '1' : '')} />
                      {f.label}
                    </label>
                  </div>
                );
              return (
                <div className="pfield" key={f.id}>
                  <label className="lbl" htmlFor={`f-${f.id}`}>{f.label}</label>
                  {f.type === 'select' ? (
                    <select id={`f-${f.id}`} className="box-input" value={v} onChange={(e) => setField(f.id, e.target.value)}>
                      <option value="">—</option>
                      {f.opts!.map((o) => <option key={o} value={o}>{o}{f.stars ? ' ★' : ''}</option>)}
                    </select>
                  ) : f.type === 'area' ? (
                    <AreaField f={f} value={v} onChange={(x) => setField(f.id, x)} />
                  ) : (
                    <input id={`f-${f.id}`} type="text" className="box-input" placeholder={f.ph} maxLength={f.max} value={v} onChange={(e) => setField(f.id, e.target.value)} />
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </Drawer>
  );
}
