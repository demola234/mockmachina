'use client';

import { useSyncExternalStore } from 'react';

export const EASE = 'cubic-bezier(.2,.8,.2,1)';

const REDUCE = '(prefers-reduced-motion: reduce)';

/** True when the visitor asked for less motion. Safe to call only in the browser. */
export const calm = (): boolean => window.matchMedia(REDUCE).matches;

/** The reduced-motion preference as React state; false while rendering on the server. */
export function useCalm(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(REDUCE);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    calm,
    () => false
  );
}

/**
 * A damped spring. It keeps its position and speed when its target changes,
 * so anything driven by it can be interrupted mid-flight.
 * `response` is the period in seconds; `damping` is the damping ratio (1 = no bounce).
 */
export class Spring {
  x: number;
  target: number;
  v = 0;

  constructor(
    x: number,
    public response: number,
    public damping: number
  ) {
    this.x = this.target = x;
  }

  to(target: number, v?: number): this {
    this.target = target;
    if (v !== undefined) this.v = v;
    return this;
  }

  snap(x: number): void {
    this.x = this.target = x;
    this.v = 0;
  }

  get rest(): boolean {
    return this.x === this.target && this.v === 0;
  }

  step(dt: number): void {
    if (this.rest) return;
    const w = (2 * Math.PI) / this.response;
    const z = this.damping;
    const a = this.x - this.target;
    if (z < 1) {
      const wd = w * Math.sqrt(1 - z * z);
      const e = Math.exp(-z * w * dt);
      const c = Math.cos(wd * dt);
      const s = Math.sin(wd * dt);
      const b = (this.v + z * w * a) / wd;
      this.x = this.target + e * (a * c + b * s);
      this.v = e * ((b * wd - z * w * a) * c - (a * wd + z * w * b) * s);
    } else {
      const e = Math.exp(-w * dt);
      const b = this.v + w * a;
      this.x = this.target + (a + b * dt) * e;
      this.v = e * (b - w * (a + b * dt));
    }
    if (Math.abs(this.x - this.target) < 0.0005 && Math.abs(this.v) < 0.005) this.snap(this.target);
  }
}

/** The same spring as a CSS `linear()` easing, for elements that mount fresh each time. */
export function springEase(response: number, damping: number): { duration: number; easing: string } {
  const s = new Spring(0, response, damping).to(1);
  const n = 40;
  const out = [0];
  for (let i = 0; i < n; i++) {
    s.step((response * 1.5) / n);
    out.push(+s.x.toFixed(4));
  }
  out[n] = 1;
  return { duration: response * 1500, easing: 'linear(' + out.join(',') + ')' };
}

/** Fade and slide each element in, one after another. */
export function rise(list: Iterable<Element>, step: number, y: number, x = 0): void {
  let i = 0;
  for (const e of list) {
    e.animate(
      [
        { opacity: 0, transform: `translate(${x}px,${y}px)` },
        { opacity: 1, transform: 'none' }
      ],
      { duration: 380, delay: i++ * step, easing: EASE, fill: 'backwards' }
    );
  }
}
