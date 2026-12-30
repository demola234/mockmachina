import { Spring } from '@/lib/motion';
import { CAST_ART } from './cast-art';

type Sticker = {
  e: SVGSVGElement;
  bo: Element;
  sh: Element;
  bd: Element | null;
  ey: Element | null;
  fc: Element;
  fa: SVGElement;
  fb: SVGElement;
};

/**
 * The row of stickers on the demo app's screen, one per state.
 * Flick it to change state; tap one to pet it. Everything runs on springs and stops
 * drawing when nothing moves (until the next blink is due).
 * (Method: illustrated-motion-apps, MIT.)
 */
export class Cast {
  /** No motion: positions snap and nothing idles. */
  still = false;

  private now = 0;
  private timers: [number, () => void][] = [];
  private raf = 0;
  private alarm: ReturnType<typeof setTimeout> | undefined;
  private t0 = 0;
  private seed = 7;
  private joy = 0;
  private held = false;
  private home = 0;
  private readonly page: Spring;
  private readonly pop = new Spring(1, 0.41, 0.47);
  private readonly hop = new Spring(0, 0.34, 0.6);
  private readonly sq = new Spring(0, 0.32, 0.42);
  private readonly tilt = new Spring(0, 0.4, 0.55);
  private readonly bd = new Spring(1, 0.36, 0.55);
  private readonly gx = new Spring(0, 0.28, 0.85);
  private readonly gy = new Spring(0, 0.28, 0.85);
  private readonly lid = new Spring(1, 0.12, 1);
  private readonly springs: Spring[];
  private readonly el: Sticker[];
  private readonly ro: ResizeObserver;
  private readonly off: () => void;

  /**
   * @param host an empty element the stickers are drawn in
   * @param pick a flick landed on sticker i
   * @param touched someone started using it
   */
  constructor(
    private readonly host: HTMLElement,
    at: number,
    private readonly pick: (i: number) => void,
    private readonly touched: () => void
  ) {
    this.page = new Spring(at, 0.45, 0.88);
    this.springs = [this.page, this.pop, this.hop, this.sq, this.tilt, this.bd, this.gx, this.gy, this.lid];
    host.innerHTML = CAST_ART.map(
      (c) => `<svg viewBox="0 0 400 400" aria-hidden="true" style="position:absolute;left:50%;bottom:0;overflow:visible;display:none;will-change:transform">${c}</svg>`
    ).join('');
    this.el = [...host.children].map((e) => {
      const q = <T extends Element>(s: string) => e.querySelector<T>(s);
      return { e: e as SVGSVGElement, bo: q('.bo')!, sh: q('.sh')!, bd: q('.bd'), ey: q('.fa .ey'), fc: q('.fc')!, fa: q<SVGElement>('.fa')!, fb: q<SVGElement>('.fb')! };
    });
    this.ro = new ResizeObserver(() => this.paint());
    this.ro.observe(host);
    this.off = this.listen();
    this.idle();
    this.paint();
  }

  private get at(): number {
    return Math.round(this.page.target);
  }

  private rand(): number {
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  /** Run f after s seconds of animation time. */
  after(s: number, f: () => void): void {
    this.timers.push([this.now + s, f]);
    this.wake();
  }

  private readonly tick = (t: number): void => {
    this.raf = 0;
    const dt = this.t0 ? Math.min(0.05, (t - this.t0) / 1000) : 1 / 60;
    this.t0 = t;
    this.step(dt);
    if (!this.springs.every((s) => s.rest)) this.wake();
    else this.sleep();
  };

  private wake(): void {
    clearTimeout(this.alarm);
    if (!this.raf) this.raf = requestAnimationFrame(this.tick);
  }

  // nothing moves: stop drawing until the next timer is due
  private sleep(): void {
    this.t0 = 0;
    if (!this.timers.length) return;
    const next = Math.min(...this.timers.map((t) => t[0]));
    this.alarm = setTimeout(() => {
      this.now = next;
      this.wake();
    }, Math.max(0, (next - this.now) * 1000));
  }

  private step(dt: number): void {
    this.now += dt;
    const due = this.timers.filter((t) => t[0] <= this.now);
    this.timers = this.timers.filter((t) => t[0] > this.now);
    due.forEach((t) => t[1]());
    this.springs.forEach((s) => s.step(dt));
    this.paint();
  }

  private paint(): void {
    const W = this.host.clientWidth;
    const H = this.host.clientHeight;
    if (!W || !H) return;
    const size = Math.min(H * 1.06, 196);
    this.el.forEach((k, i) => {
      const d = i - this.page.x;
      const st = k.e.style;
      if (Math.abs(d) > 1.15) {
        st.display = 'none';
        return;
      }
      const me = i === this.at;
      const up = Math.max(0, me ? this.hop.x : 0);
      st.display = 'block';
      st.width = st.height = size + 'px';
      st.marginBottom = -size * 0.062 + 'px';
      st.transform = `translateX(${(d * W * 0.8 - size / 2).toFixed(2)}px) scale(${(1 - Math.min(0.3, Math.abs(d) * 0.3)).toFixed(4)})`;
      st.transformOrigin = '50% 92%';
      // leans into the direction it travels; squash keeps the volume and is anchored at the feet
      const sy = 1 + Math.max(-0.14, Math.min(0.14, me ? this.sq.x : 0));
      const sc = me ? this.pop.x : 1;
      const lean = Math.max(-14, Math.min(14, this.page.v * 2.2)) + (me ? this.tilt.x : 0);
      k.bo.setAttribute('transform', `translate(200 ${(366 - up).toFixed(2)}) rotate(${lean.toFixed(2)}) scale(${(sc / sy).toFixed(4)} ${(sc * sy).toFixed(4)}) translate(-200 -366)`);
      k.sh.setAttribute('rx', (92 * sc * (1 - up / 260)).toFixed(1));
      if (k.bd) k.bd.setAttribute('transform', `scale(${Math.max(0, me ? this.bd.x : 1).toFixed(4)})`);
      k.fc.setAttribute('transform', me ? `translate(${(this.gx.x * 9).toFixed(2)} ${(this.gy.x * 6).toFixed(2)})` : '');
      if (k.ey) k.ey.setAttribute('transform', me ? `translate(0 ${(this.eyeY(i) * (1 - this.lid.x)).toFixed(2)}) scale(1 ${Math.max(0.08, this.lid.x).toFixed(3)})` : '');
      const joy = me && this.joy > this.now;
      k.fa.style.display = joy ? 'none' : '';
      k.fb.style.display = joy ? '' : 'none';
    });
  }

  private eyeY(i: number): number {
    return i < 3 ? 236 : i < 6 ? 256 : i < 9 ? 246 : 202;
  }

  private arrive(delay: number): void {
    if (this.still) {
      this.pop.snap(1);
      this.bd.snap(1);
      return;
    }
    this.bd.snap(0);
    this.after(delay + 0.08, () => this.bd.to(1));
    this.after(delay, () => this.sq.to(0, -1.6));
    this.glance((this.rand() - 0.5) * 1.4, -0.3);
  }

  /** The state changed from outside (tabs, autoplay, a button in the app). */
  show(i: number, dir: number): void {
    if (i === this.at) return;
    if (this.still) {
      this.page.snap(i);
      this.arrive(0);
      this.paint();
      return;
    }
    if (Math.abs(i - this.page.x) > 1) this.page.x = i - dir;
    this.page.response = 0.45;
    this.page.to(i);
    this.arrive(0.2);
    this.wake();
  }

  hopUp(joy = false): void {
    if (joy) {
      this.joy = this.now + 0.9;
      this.after(0.92, () => {});
    }
    if (!this.still) {
      this.sq.to(0, 1.4);
      this.hop.to(0, 620);
      this.after(0.3, () => this.sq.to(0, -1.5));
    }
    this.wake();
  }

  refuse(): void {
    if (!this.still) {
      this.tilt.response = 0.18;
      this.tilt.damping = 0.3;
      this.tilt.to(0, 420);
    }
    this.wake();
  }

  private pet(): void {
    this.tilt.response = 0.4;
    this.tilt.damping = 0.55;
    if (!this.still) this.tilt.to(0, (this.rand() > 0.5 ? 1 : -1) * 90);
    this.hopUp(true);
  }

  look(x: number, y: number): void {
    if (this.still) return;
    this.gx.to(x);
    this.gy.to(y);
    this.wake();
  }

  private glance(x: number, y: number): void {
    this.look(x, y);
    this.after(1, () => {
      if (!this.held) this.look(0, 0);
    });
  }

  private blink(): void {
    if (this.still) return;
    this.lid.to(0);
    this.after(0.11, () => this.lid.to(1));
  }

  private idle(): void {
    this.after(2 + this.rand() * 3, () => {
      if (this.host.closest('[data-on]') && !document.hidden) {
        this.blink();
        if (this.rand() > 0.6) this.glance(this.rand() * 2 - 1, this.rand() - 0.5);
      }
      this.idle();
    });
  }

  private listen(): () => void {
    const h = this.host;
    const last = this.el.length - 1;
    const W = () => h.clientWidth * 0.8;
    const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
    const rubber = (x: number) => (x < 0 ? -0.3 * (1 - Math.exp(x * 1.5)) : x > last ? last + 0.3 * (1 - Math.exp((last - x) * 1.5)) : x);
    let id: number | null = null;
    let x0 = 0;
    let from = 0;
    let drag = false;
    let pts: [number, number][] = [];

    const down = (e: PointerEvent) => {
      if (id !== null || e.button) return;
      id = e.pointerId;
      x0 = e.clientX;
      drag = false;
      pts = [[e.timeStamp, e.clientX]];
      this.home = this.at;
      this.held = true;
      this.touched();
      // touching something that glides stops it where it is
      from = this.page.x;
      if (!this.page.rest) {
        this.page.snap(from);
        drag = true;
      }
      h.setPointerCapture(id);
      this.sq.to(-0.05);
      this.wake();
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      let dx = e.clientX - x0;
      if (!drag) {
        if (Math.abs(dx) < 8) return;
        drag = true;
        x0 += Math.sign(dx) * 8;
        dx = e.clientX - x0;
      }
      pts.push([e.timeStamp, e.clientX]);
      // keep 50ms of samples, and at least two points for slow phones
      pts = pts.filter((p, i) => e.timeStamp - p[0] <= 50 || i > pts.length - 3);
      this.page.snap(rubber(from - dx / W()));
      this.gx.to(clamp(dx / 60, -1, 1));
      this.wake();
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      this.held = false;
      this.sq.to(0);
      this.look(0, 0);
      if (!drag) {
        if (e.type === 'pointerup') this.pet();
        return;
      }
      const a = pts[0]!;
      const b = pts[pts.length - 1]!;
      const fresh = e.timeStamp - b[0] < 60 && b[0] > a[0];
      const v = clamp(fresh ? ((-(b[1] - a[1]) / (b[0] - a[0])) * 1000) / W() : 0, -7, 7);
      // decide by where the flick would coast to, one state per flick
      const to = clamp(clamp(Math.round(this.page.x + v * 0.26), this.home - 1, this.home + 1), 0, last);
      if (this.still) this.page.snap(to);
      else this.page.to(to, (to === 0 && v < 0) || (to === last && v > 0) ? v / 2 : v);
      if (to !== this.home) {
        this.arrive(0.16);
        this.pick(to);
      }
      this.wake();
      this.paint();
    };
    h.addEventListener('pointerdown', down);
    h.addEventListener('pointermove', move);
    h.addEventListener('pointerup', up);
    h.addEventListener('pointercancel', up);
    return () => {
      h.removeEventListener('pointerdown', down);
      h.removeEventListener('pointermove', move);
      h.removeEventListener('pointerup', up);
      h.removeEventListener('pointercancel', up);
    };
  }

  destroy(): void {
    cancelAnimationFrame(this.raf);
    clearTimeout(this.alarm);
    this.ro.disconnect();
    this.off();
    this.host.innerHTML = '';
  }
}
