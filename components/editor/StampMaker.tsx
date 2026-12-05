'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { loadImage, toCanvas } from '@/lib/image';
import { drawStamp, type StampView } from '@/lib/canvas/stamp';
import { Drawer } from '../ui/Drawer';

export function StampMaker({
  stamp,
  stampLand,
  onUse,
  onRemove,
  open,
  onOpenChange,
  sourceUrl,
  say,
}: {
  stamp: string;
  stampLand: boolean;
  onUse: (png: string, landscape: boolean) => void;
  onRemove: () => void;
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** A photo data URL to load into the editor (set when "Stamp" is tapped on a thumbnail). */
  sourceUrl: { url: string; n: number } | null;
  say: (m: string) => void;
}) {
  const cv = useRef<HTMLCanvasElement>(null);
  const src = useRef<HTMLCanvasElement | null>(null);
  const view = useRef<StampView>({ zoom: 1, ox: 0, oy: 0 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const [has, setHas] = useState(false);
  const [land, setLand] = useState(stampLand);
  const [zoom, setZoom] = useState(1);

  const redraw = useCallback(() => {
    if (cv.current && src.current) drawStamp(cv.current, src.current, view.current, land);
  }, [land]);
  useEffect(redraw, [redraw, has]);

  const setSource = useCallback((img: HTMLImageElement) => {
    src.current = toCanvas(img, 1100);
    view.current = { zoom: 1, ox: 0, oy: 0 };
    setZoom(1);
    setHas(true);
    onOpenChange(true);
  }, [onOpenChange]);

  useEffect(() => {
    if (sourceUrl) loadImage(sourceUrl.url).then(setSource).catch(() => say('That photo could not be read.'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceUrl]);

  const nudge = (dx: number, dy: number) => { view.current.ox += dx; view.current.oy += dy; redraw(); };

  return (
    <Drawer title="Postage stamp maker" open={open} onOpenChange={onOpenChange}>
      <p className="hint">Crop a photo into a postage stamp for the top right of your letter.</p>
      <div className="photo-bar">
        <label className="btn-ghost filebtn">
          Choose photo
          <input type="file" accept="image/*" onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = '';
            if (f) loadImage(f).then(setSource).catch(() => say('That photo could not be read. Try JPEG or PNG.'));
          }} />
        </label>
        <span className="mono">or tap Stamp on any photo</span>
      </div>
      {has && (
        <div className="stamp-editor">
          <canvas
            id="stampCv"
            ref={cv}
            tabIndex={0}
            aria-label="Stamp preview. Drag or use arrow keys to position."
            onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch {} }}
            onPointerMove={(e) => {
              if (!drag.current || !cv.current) return;
              const k = cv.current.width / cv.current.getBoundingClientRect().width;
              view.current.ox += (e.clientX - drag.current.x) * k;
              view.current.oy += (e.clientY - drag.current.y) * k;
              drag.current = { x: e.clientX, y: e.clientY };
              redraw();
            }}
            onPointerUp={() => (drag.current = null)}
            onPointerCancel={() => (drag.current = null)}
            onKeyDown={(e) => {
              const d = ({ ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] } as Record<string, number[]>)[e.key];
              if (d) { e.preventDefault(); nudge(d[0], d[1]); }
            }}
          />
          <div className="stamp-controls">
            <div className="seg" role="group" aria-label="Stamp shape">
              <button type="button" className="pill-btn" aria-pressed={!land} onClick={() => { view.current.ox = view.current.oy = 0; setLand(false); }}>Portrait</button>
              <button type="button" className="pill-btn" aria-pressed={land} onClick={() => { view.current.ox = view.current.oy = 0; setLand(true); }}>Landscape</button>
            </div>
            <label className="lbl" htmlFor="stampZoom">Zoom</label>
            <input id="stampZoom" type="range" min="1" max="3" step="0.01" value={zoom} onChange={(e) => { const z = parseFloat(e.target.value) || 1; view.current.zoom = z; setZoom(z); redraw(); }} />
            <p className="mono" style={{ margin: 0 }}>Drag the photo to reposition it.</p>
            <div>
              <button type="button" className="btn-primary" onClick={() => { if (!cv.current) return; onUse(cv.current.toDataURL('image/png'), land); say('Stamp added to the top right of your letter.'); }}>Use as stamp</button>
            </div>
          </div>
        </div>
      )}
      {stamp && (
        <div className="stamp-cur">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={stamp} alt="Your stamp" />
          <div>
            <span className="mono">Your stamp is in the top right of the letter.</span><br />
            <button type="button" className="linkbtn" onClick={() => { onRemove(); say('Stamp removed.'); }}>Remove stamp</button>
          </div>
        </div>
      )}
    </Drawer>
  );
}
