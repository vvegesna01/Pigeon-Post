/** Perforated postage-stamp renderer (ported from the reference). Browser only. */
export type StampView = { zoom: number; ox: number; oy: number };

export function stampSize(landscape: boolean) {
  return landscape ? { W: 250, H: 200 } : { W: 200, H: 250 };
}

/** Draws into `cv`, clamping the pan offsets in `view`. */
export function drawStamp(cv: HTMLCanvasElement, src: HTMLCanvasElement, view: StampView, landscape: boolean) {
  const { W, H } = stampSize(landscape);
  const m = 22;
  cv.width = W;
  cv.height = H;
  const x = cv.getContext('2d')!;
  x.clearRect(0, 0, W, H);
  x.fillStyle = '#fdfaf3';
  x.fillRect(0, 0, W, H);
  const ww = W - 2 * m,
    wh = H - 2 * m;
  const s = Math.max(ww / src.width, wh / src.height) * view.zoom;
  const dw = src.width * s,
    dh = src.height * s;
  const mx = (dw - ww) / 2,
    my = (dh - wh) / 2;
  view.ox = Math.max(-mx, Math.min(mx, view.ox));
  view.oy = Math.max(-my, Math.min(my, view.oy));
  x.save();
  x.beginPath();
  x.rect(m, m, ww, wh);
  x.clip();
  x.drawImage(src, m + ww / 2 + view.ox - dw / 2, m + wh / 2 + view.oy - dh / 2, dw, dh);
  x.restore();
  x.strokeStyle = 'rgba(0,0,0,0.2)';
  x.lineWidth = 1;
  x.strokeRect(m + 0.5, m + 0.5, ww - 1, wh - 1);
  x.globalCompositeOperation = 'destination-out';
  const r = 6,
    step = 17;
  const holes = (len: number, fixed: number, horiz: boolean) => {
    const n = Math.max(1, Math.round(len / step)),
      gap = len / n;
    for (let i = 0; i <= n; i++) {
      x.beginPath();
      if (horiz) x.arc(i * gap, fixed, r, 0, Math.PI * 2);
      else x.arc(fixed, i * gap, r, 0, Math.PI * 2);
      x.fill();
    }
  };
  holes(W, 0, true);
  holes(W, H, true);
  holes(H, 0, false);
  holes(H, W, false);
  x.globalCompositeOperation = 'source-over';
}
