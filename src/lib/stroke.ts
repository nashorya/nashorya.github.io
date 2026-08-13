export type StrokeKind = 'walk' | 'work' | 'journal' | 'about' | 'missing';

type Pt = { x: number; y: number; p: number };

const INK = 'rgba(8, 8, 8, 0.94)';
const INK_SOFT = 'rgba(8, 8, 8, 0.22)';
const MAX_DRAW = 0.86;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function catmullRom(points: Pt[], samplesPerSeg = 28): Pt[] {
  if (points.length < 2) return points.slice();
  const out: Pt[] = [];
  const n = points.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(n - 1, i + 2)];
    for (let s = 0; s < samplesPerSeg; s++) {
      const t = s / samplesPerSeg;
      const t2 = t * t;
      const t3 = t2 * t;
      out.push({
        x:
          0.5 *
          (2 * p1.x +
            (-p0.x + p2.x) * t +
            (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 +
            (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
        y:
          0.5 *
          (2 * p1.y +
            (-p0.y + p2.y) * t +
            (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 +
            (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
        p: lerp(p1.p, p2.p, t),
      });
    }
  }
  out.push(points[n - 1]);
  return out;
}

function controlPoints(kind: StrokeKind, w: number, h: number, mobile: boolean): Pt[] {
  const X = (n: number) => n * w;
  const Y = (n: number) => n * h;
  const inset = mobile ? 0.16 : 0.1;

  if (kind === 'about') {
    return [
      { x: X(0.06), y: Y(0.28), p: 1 },
      { x: X(0.22), y: Y(0.18), p: 0.92 },
      { x: X(0.48), y: Y(0.34), p: 0.55 },
      { x: X(0.7), y: Y(0.3), p: 0.22 },
      { x: X(0.88), y: Y(0.22), p: 0.06 },
    ];
  }

  if (kind === 'missing') {
    return [
      { x: X(0.08), y: Y(0.42), p: 0.35 },
      { x: X(0.28), y: Y(0.3), p: 0.28 },
      { x: X(0.52), y: Y(0.48), p: 0.18 },
      { x: X(0.74), y: Y(0.36), p: 0.1 },
      { x: X(1.06), y: Y(0.28), p: 0.02 },
    ];
  }

  if (kind === 'journal') {
    return [
      { x: X(0.04), y: Y(0.16), p: 0.85 },
      { x: X(0.28), y: Y(0.1), p: 0.7 },
      { x: X(0.5), y: Y(0.22), p: 0.45 },
      { x: X(0.72), y: Y(0.14), p: 0.2 },
      { x: X(0.94), y: Y(0.2), p: 0.06 },
    ];
  }

  if (kind === 'work') {
    const xs = mobile
      ? [0.2, 0.72, 0.24, 0.7, 0.26, 0.68, 0.3, 0.78]
      : [0.14, 0.78, 0.18, 0.82, 0.16, 0.8, 0.22, 0.88];
    const ys = [0.08, 0.2, 0.34, 0.48, 0.62, 0.74, 0.86, 0.97];
    const ps = [0.9, 0.78, 0.7, 0.62, 0.5, 0.36, 0.18, 0.05];
    return xs.map((x, i) => ({ x: X(x), y: Y(ys[i]), p: ps[i] }));
  }

  // walk: wet head under the name, then ink pools, then 飞白 off the page
  const xs = mobile
    ? [0.08, 0.55, 0.78, 0.22, 0.74, 0.2, 0.76, 0.22, 0.7, 0.28, 0.62, 0.82, 1.08]
    : [0.05, 0.42, 0.78, 0.18, 0.76, 0.2, 0.8, 0.16, 0.78, 0.24, 0.68, 0.86, 1.12];
  const ys = [0.045, 0.07, 0.12, 0.22, 0.32, 0.42, 0.52, 0.62, 0.72, 0.8, 0.88, 0.95, 1.04];
  const ps = [1, 0.92, 0.78, 0.7, 0.64, 0.58, 0.5, 0.42, 0.32, 0.22, 0.12, 0.05, 0.015];
  return xs.map((x, i) => ({
    x: X(Math.max(inset * 0.4, x)),
    y: Y(ys[i]),
    p: ps[i],
  }));
}

function widthFor(p: number, t: number, scale: number) {
  const pulse = 1 + 0.1 * Math.sin(t * 21.4) + 0.05 * Math.sin(t * 47);
  const head = t < 0.12 ? lerp(1.35, 1, t / 0.12) : 1;
  const tail = t > 0.72 ? lerp(1, 0.12, (t - 0.72) / 0.28) : 1;
  return Math.max(0.6, p * pulse * head * tail * scale);
}

function normals(poly: Pt[]) {
  const nrm: { x: number; y: number }[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[Math.max(0, i - 1)];
    const b = poly[Math.min(poly.length - 1, i + 1)];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    nrm.push({ x: -dy / len, y: dx / len });
  }
  return nrm;
}

function drawRibbon(
  ctx: CanvasRenderingContext2D,
  poly: Pt[],
  nrm: { x: number; y: number }[],
  end: number,
  scale: number,
  alpha = 1,
) {
  if (end < 2) return;
  const left: { x: number; y: number }[] = [];
  const right: { x: number; y: number }[] = [];
  for (let i = 0; i < end; i++) {
    const t = i / Math.max(1, poly.length - 1);
    const w = widthFor(poly[i].p, t, scale);
    left.push({
      x: poly[i].x + nrm[i].x * w,
      y: poly[i].y + nrm[i].y * w,
    });
    right.push({
      x: poly[i].x - nrm[i].x * w,
      y: poly[i].y - nrm[i].y * w,
    });
  }
  ctx.beginPath();
  ctx.moveTo(left[0].x, left[0].y);
  for (let i = 1; i < left.length; i++) ctx.lineTo(left[i].x, left[i].y);
  for (let i = right.length - 1; i >= 0; i--) ctx.lineTo(right[i].x, right[i].y);
  ctx.closePath();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawBleed(
  ctx: CanvasRenderingContext2D,
  poly: Pt[],
  nrm: { x: number; y: number }[],
  end: number,
  scale: number,
  rand: () => number,
) {
  const bleedUntil = Math.min(end, Math.floor(poly.length * 0.16));
  if (bleedUntil < 4) return;

  ctx.save();
  ctx.filter = 'blur(3.5px)';
  drawRibbon(ctx, poly, nrm, bleedUntil, scale * 1.55, 0.18);
  ctx.filter = 'blur(7px)';
  drawRibbon(ctx, poly, nrm, bleedUntil, scale * 2.1, 0.08);
  ctx.restore();

  ctx.strokeStyle = INK_SOFT;
  ctx.lineCap = 'round';
  for (let i = 2; i < bleedUntil; i += 2) {
    if (rand() > 0.38) continue;
    const t = i / Math.max(1, poly.length - 1);
    const w = widthFor(poly[i].p, t, scale);
    const side = rand() > 0.5 ? 1 : -1;
    const len = (4 + rand() * 16) * (scale / 18);
    ctx.lineWidth = 0.6 + rand() * 1.1;
    ctx.globalAlpha = 0.18 + rand() * 0.22;
    ctx.beginPath();
    ctx.moveTo(poly[i].x + nrm[i].x * w * side * 0.85, poly[i].y + nrm[i].y * w * side * 0.85);
    ctx.lineTo(
      poly[i].x + nrm[i].x * (w * side + len),
      poly[i].y + nrm[i].y * (w * side + len),
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawFeibai(
  ctx: CanvasRenderingContext2D,
  poly: Pt[],
  nrm: { x: number; y: number }[],
  start: number,
  end: number,
  scale: number,
  rand: () => number,
) {
  if (end - start < 4) return;
  const bristles = 8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = INK;

  for (let b = 0; b < bristles; b++) {
    const offset = (b - (bristles - 1) / 2) * (scale * 0.22) * (0.55 + rand() * 0.7);
    const drop = 0.08 + rand() * 0.2;
    ctx.beginPath();
    let drawing = false;
    let gap = 0;
    for (let i = start; i < end; i++) {
      const local = (i - start) / Math.max(1, end - start);
      if (local > 1 - drop) break;
      if (rand() < 0.045 + local * 0.12) {
        drawing = false;
        gap = 2 + Math.floor(rand() * 6);
      }
      if (gap > 0) {
        gap--;
        continue;
      }
      const x = poly[i].x + nrm[i].x * offset * (1 + local * 0.8);
      const y = poly[i].y + nrm[i].y * offset * (1 + local * 0.8);
      ctx.lineWidth = Math.max(0.35, (1.6 - local * 1.35) * (0.45 + rand() * 0.4) * (scale / 18));
      ctx.globalAlpha = Math.max(0.12, 0.82 - local * 0.7) * (0.55 + rand() * 0.45);
      if (!drawing) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        drawing = true;
      } else {
        ctx.lineTo(x, y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, y);
      }
    }
  }
  ctx.globalAlpha = 1;
}

function scrollProgress() {
  const el = document.documentElement;
  const max = el.scrollHeight - el.clientHeight;
  if (max <= 1) return MAX_DRAW * 0.42;
  return Math.min(MAX_DRAW, window.scrollY / max);
}

export function mountStroke(canvas: HTMLCanvasElement, kind: StrokeKind) {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => undefined;

  let poly: Pt[] = [];
  let nrm: { x: number; y: number }[] = [];
  let scale = 18;
  let display = reduced ? scrollProgress() : 0;
  let raf = 0;
  let running = true;

  const layout = () => {
    const host = canvas.closest('.walk') ?? document.body;
    const w = Math.max(1, host.clientWidth || window.innerWidth);
    const h = Math.max(
      1,
      host.scrollHeight,
      document.documentElement.scrollHeight,
      window.innerHeight,
    );
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mobile = w < 740;
    scale = mobile ? Math.max(11, w * 0.028) : Math.max(14, w * 0.016);
    poly = catmullRom(controlPoints(kind, w, h, mobile), mobile ? 22 : 32);
    nrm = normals(poly);
  };

  const paint = (progress: number) => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    if (poly.length < 4) return;

    const end = Math.max(3, Math.floor(poly.length * progress));
    const rand = mulberry32(kind.length * 997 + end);

    if (kind === 'missing') {
      drawFeibai(ctx, poly, nrm, 0, end, scale, rand);
      return;
    }

    const bodyEnd =
      kind === 'about'
        ? end
        : Math.min(end, Math.floor(poly.length * Math.min(progress, 0.74)));

    if (kind === 'walk' || kind === 'about' || kind === 'journal') {
      drawBleed(ctx, poly, nrm, Math.min(bodyEnd, Math.floor(poly.length * 0.18)), scale, rand);
    }

    drawRibbon(ctx, poly, nrm, bodyEnd, scale, kind === 'journal' ? 0.92 : 1);

    const feiStart = Math.floor(poly.length * (kind === 'work' ? 0.62 : 0.7));
    if (end > feiStart) {
      drawFeibai(ctx, poly, nrm, feiStart, end, scale, rand);
    }
  };

  const tick = () => {
    if (!running) return;
    const target = kind === 'missing' ? Math.max(0.55, scrollProgress()) : scrollProgress();
    if (reduced) {
      display = target;
      paint(display);
      return;
    }
    display += (target - display) * 0.085;
    if (Math.abs(target - display) < 0.0004) display = target;
    paint(display);
    raf = requestAnimationFrame(tick);
  };

  layout();
  paint(reduced ? scrollProgress() : 0.02);
  if (!reduced) raf = requestAnimationFrame(tick);

  const onScroll = () => {
    if (reduced) paint(scrollProgress());
  };
  const onResize = () => {
    layout();
    paint(display || scrollProgress());
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  const ro = new ResizeObserver(onResize);
  const host = canvas.closest('.walk');
  if (host) ro.observe(host);

  return () => {
    running = false;
    cancelAnimationFrame(raf);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onResize);
    ro.disconnect();
  };
}
