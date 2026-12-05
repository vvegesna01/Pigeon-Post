/** Wax-seal PNG generator for the sign-off image. Transparent background. Browser only. */
export type SealStyle = { id: string; name: string; light: string; mid: string; dark: string; edge: string };

export const SEAL_STYLES: SealStyle[] = [
  { id: 'sage', name: 'Sage', light: '#7FAE88', mid: '#4f7a58', dark: '#2A4230', edge: '#1F3324' },
  { id: 'burgundy', name: 'Burgundy', light: '#c4586a', mid: '#8e2a3d', dark: '#5a1624', edge: '#3d0f18' },
  { id: 'navy', name: 'Navy', light: '#5f7fb8', mid: '#2e4a80', dark: '#1a2c52', edge: '#101c36' },
  { id: 'gold', name: 'Gold', light: '#e6c46a', mid: '#b8902c', dark: '#7a5c14', edge: '#523d0a' },
];

/** Deterministic blobby outline so seals look hand-pressed, not perfect circles. */
function blob(x: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  const n = 28;
  x.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + 0.045 * Math.sin(a * 3 + 0.8) + 0.03 * Math.sin(a * 5 + 2.1) + 0.02 * Math.sin(a * 7));
    const px = cx + Math.cos(a) * rr, py = cy + Math.sin(a) * rr;
    i === 0 ? x.moveTo(px, py) : x.lineTo(px, py);
  }
  x.closePath();
}

export function sealPng(text: string, style: SealStyle, size = 160): string {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const x = c.getContext('2d')!;
  const cx = size / 2, cy = size / 2 - size * 0.015, r = size * 0.43;
  // soft drop shadow so it reads on white and dark papers
  x.save();
  x.shadowColor = 'rgba(0,0,0,0.35)';
  x.shadowBlur = size * 0.06;
  x.shadowOffsetY = size * 0.03;
  blob(x, cx, cy, r);
  x.fillStyle = style.edge;
  x.fill();
  x.restore();
  const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
  g.addColorStop(0, style.light);
  g.addColorStop(0.55, style.mid);
  g.addColorStop(1, style.dark);
  blob(x, cx, cy, r * 0.97);
  x.fillStyle = g;
  x.fill();
  // pressed ring
  x.lineWidth = size * 0.014;
  x.strokeStyle = 'rgba(255,255,255,0.28)';
  x.beginPath(); x.arc(cx, cy, r * 0.68, 0, Math.PI * 2); x.stroke();
  x.strokeStyle = 'rgba(0,0,0,0.25)';
  x.beginPath(); x.arc(cx, cy, r * 0.68 + size * 0.012, 0, Math.PI * 2); x.stroke();
  // glyph, embossed
  const glyph = [...text.trim()].slice(0, 2).join('') || '✉';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `600 ${size * (glyph.length > 1 ? 0.3 : 0.38)}px Georgia, "Times New Roman", serif`;
  x.fillStyle = 'rgba(0,0,0,0.35)';
  x.fillText(glyph, cx, cy + size * 0.012);
  x.fillStyle = 'rgba(255,255,255,0.92)';
  x.fillText(glyph, cx, cy);
  return c.toDataURL('image/png');
}
