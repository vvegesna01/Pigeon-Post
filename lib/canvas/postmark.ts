/** Circular postmark (with wavy cancel lines) drawn on canvas. Browser only. */
function arcText(x: CanvasRenderingContext2D, text: string, cx: number, cy: number, r: number, centerAngle: number, spacing: number, bottom: boolean) {
  const chars = [...text];
  const step = spacing / r;
  const total = step * (chars.length - 1);
  chars.forEach((ch, i) => {
    const a = centerAngle - total / 2 + step * i;
    x.save();
    x.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
    x.rotate(a + (bottom ? -Math.PI / 2 : Math.PI / 2));
    x.fillText(ch, 0, 0);
    x.restore();
  });
}

export type PostmarkOpts = { size?: number; day: string; year: string; top?: string; bottom?: string; ink?: string; waves?: boolean };

/** Draws the postmark centred at (cx, cy) into an existing 2D context. */
export function drawPostmark(x: CanvasRenderingContext2D, cx: number, cy: number, o: PostmarkOpts) {
  const R = (o.size ?? 90) / 2;
  const ink = o.ink ?? 'rgba(40,36,34,0.78)';
  x.save();
  x.strokeStyle = ink;
  x.fillStyle = ink;
  x.lineWidth = Math.max(1.4, R * 0.045);
  x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.stroke();
  x.lineWidth = Math.max(1, R * 0.03);
  x.beginPath(); x.arc(cx, cy, R * 0.6, 0, Math.PI * 2); x.stroke();
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `500 ${R * 0.2}px "Courier New", monospace`;
  arcText(x, (o.top ?? 'PIGEON POST').toUpperCase().slice(0, 16), cx, cy, R * 0.79, -Math.PI / 2, R * 0.17, false);
  arcText(x, (o.bottom ?? 'SEALED').toUpperCase().slice(0, 16), cx, cy, R * 0.79, Math.PI / 2, R * 0.17, true);
  x.font = `bold ${R * 0.27}px "Courier New", monospace`;
  x.fillText(o.day.toUpperCase(), cx, cy - R * 0.08);
  x.font = `${R * 0.2}px "Courier New", monospace`;
  x.fillText(o.year, cx, cy + R * 0.2);
  if (o.waves) {
    x.lineWidth = Math.max(1.4, R * 0.045);
    for (let i = 0; i < 4; i++) {
      const y = cy - R * 0.45 + i * R * 0.3;
      x.beginPath();
      for (let px = 0; px <= R * 1.6; px += 2) {
        const xx = cx + R * 0.95 + px, yy = y + Math.sin(px / (R * 0.16)) * R * 0.06;
        px === 0 ? x.moveTo(xx, yy) : x.lineTo(xx, yy);
      }
      x.stroke();
    }
  }
  x.restore();
}

/** A standalone transparent postmark PNG. */
export function postmarkPng(o: PostmarkOpts): string {
  const size = o.size ?? 180;
  const w = o.waves ? Math.round(size * 2.6) : size + 8;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = size + 8;
  drawPostmark(c.getContext('2d')!, size / 2 + 4, size / 2 + 4, { ...o, size });
  return c.toDataURL('image/png');
}
