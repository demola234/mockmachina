const CELL = 6;
const STOPS = [
  [255, 190, 92],
  [255, 84, 70],
  [236, 20, 150],
  [140, 20, 235],
  [34, 60, 255],
  [40, 215, 255]
] as const;

// 8x8 ordered-dither thresholds
const BAYER: number[][] = (() => {
  let b = [[0]];
  for (let k = 0; k < 3; k++) {
    const n = b.length;
    const o: number[][] = [];
    for (let y = 0; y < n * 2; y++) {
      const r: number[] = [];
      for (let x = 0; x < n * 2; x++) r.push(4 * b[y % n]![x % n]! + [[0, 2], [3, 1]][y < n ? 0 : 1]![x < n ? 0 : 1]!);
      o.push(r);
    }
    b = o;
  }
  return b.map((r) => r.map((v) => (v + 0.5) / 64));
})();

/**
 * The dithered gradient behind the demo: a slow wave, a glow under the pointer, and a ring
 * that ripples out each time the state changes. One canvas pixel per dot, scaled up by CSS;
 * the gaps between dots are a CSS grid drawn on top.
 */
export class DotField {
  private raf = 0;
  private drawn = 0;
  private t0: number | undefined;
  private size = '';
  private g: CanvasRenderingContext2D | null = null;
  private img: ImageData | null = null;
  private col = new Uint8Array(0);
  private waves: number[] = [];
  private mouse: [number, number] | null = null;
  private running = false;

  constructor(
    private readonly field: HTMLElement,
    private readonly canvas: HTMLCanvasElement
  ) {}

  /** Draw while visible; call with false when it scrolls away. */
  run(on: boolean): void {
    this.running = on;
    if (on && !this.raf) this.raf = requestAnimationFrame(this.frame);
  }

  /** A ring ripples out from the middle. */
  ripple(): void {
    this.waves.push(performance.now() / 1000);
  }

  pointer(e: PointerEvent | null): void {
    if (!e) {
      this.mouse = null;
      return;
    }
    const b = this.field.getBoundingClientRect();
    const k = this.field.offsetWidth / b.width;
    this.mouse = [((e.clientX - b.left) * k) / CELL, ((e.clientY - b.top) * k) / CELL];
  }

  stop(): void {
    this.running = false;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.canvas.width = this.canvas.height = 0;
    this.size = '';
  }

  private readonly frame = (now: number): void => {
    this.raf = 0;
    if (!this.running) return;
    this.raf = requestAnimationFrame(this.frame);
    if (now - this.drawn < 40) return; // 25 fps is plenty
    this.drawn = now;
    this.draw(now / 1000);
  };

  private draw(t: number): void {
    const c = this.canvas;
    const W = Math.ceil(this.field.offsetWidth / CELL);
    const H = Math.ceil(this.field.offsetHeight / CELL);
    if (this.size !== W + 'x' + H) {
      this.size = W + 'x' + H;
      c.width = W;
      c.height = H;
      c.style.width = W * CELL + 'px';
      c.style.height = H * CELL + 'px';
      this.g = c.getContext('2d');
      if (!this.g) return;
      this.img = this.g.createImageData(W, H);
      this.col = new Uint8Array(W * H * 3);
      for (let y = 0, i = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const p = Math.min(4.999, Math.max(0, (x / W * 0.9 + (y / H - 0.5) * 0.22 + 0.05) * 5));
          const a = STOPS[p | 0]!;
          const b = STOPS[(p | 0) + 1]!;
          const m = p % 1;
          for (let k = 0; k < 3; k++) this.col[i++] = a[k]! + (b[k]! - a[k]!) * m;
        }
    }
    if (!this.g || !this.img) return;
    if (this.t0 === undefined) this.t0 = t;
    const d = this.img.data;
    const C = this.col;
    const ph = (t - this.t0) * 0.55;
    const asp = W / H;
    this.waves = this.waves.filter((w) => t - w < 1.8);
    for (let y = 0, i = 0, j = 0; y < H; y++) {
      const v = y / H;
      const sv = Math.sin(v * 4 + ph * 0.6) * 0.7;
      const row = BAYER[y & 7]!;
      for (let x = 0; x < W; x++, i += 4, j += 3) {
        let I = 0.12 + 0.8 * Math.pow(0.5 + 0.5 * Math.sin((x / W * 2.1 + v * 1.3) * 4.712 + sv - ph), 1.3);
        if (this.mouse) {
          const q = (x - this.mouse[0]) ** 2 + (y - this.mouse[1]) ** 2;
          if (q < 500) I += 0.8 * Math.exp(-q / 90);
        }
        for (const w of this.waves) {
          const R = Math.hypot((x - W / 2) / asp, y - H / 2) - H * 0.3 - (t - w) * H * 0.42;
          if (R > -14 && R < 14) I += 0.9 * Math.exp((-R * R) / 30);
        }
        const on = I > row[x & 7]!;
        d[i] = on ? C[j]! : 12;
        d[i + 1] = on ? C[j + 1]! : 12;
        d[i + 2] = on ? C[j + 2]! : 13;
        d[i + 3] = 255;
      }
    }
    this.g.putImageData(this.img, 0, 0);
  }
}
