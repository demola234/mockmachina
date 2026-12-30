'use client';

import { useEffect, useRef, useState, type RefObject } from 'react';
import { useCalm } from './motion';

/** Marks the element with data-on while at least a quarter of it is on screen; CSS pauses animations without it. */
export function useOnScreen<T extends HTMLElement>(ref: RefObject<T | null>, threshold = 0.25): RefObject<boolean> {
  const on = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        on.current = !!e?.isIntersecting;
        if (on.current) el.dataset.on = '1';
        else delete el.dataset.on;
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, threshold]);
  return on;
}

/**
 * A little story told in beats. Beat i lasts beats[i] ms, then the next one plays; the story
 * loops, and waits while it's off screen or the tab is hidden. `go` jumps to a beat (default: the next).
 * `cycle` counts how many times the story started over, so a scene can show something new each time.
 */
export function useScene<T extends HTMLElement>(beats: readonly number[], start: number) {
  const ref = useRef<T>(null);
  const on = useOnScreen(ref);
  const still = useCalm();
  const [s, setS] = useState({ beat: start, cycle: 0, round: 0 });

  useEffect(() => {
    if (still) return;
    let t: ReturnType<typeof setTimeout>;
    const wait = () => {
      if (on.current && !document.hidden) setS((p) => step(p, (p.beat + 1) % beats.length));
      else t = setTimeout(wait, 400);
    };
    t = setTimeout(wait, beats[s.beat]);
    return () => clearTimeout(t);
  }, [s.beat, s.round, still, beats, on]);

  const go = (to?: number, restart = false) => setS((p) => step(p, to ?? (p.beat + 1) % beats.length, restart));
  return { ref, beat: s.beat, cycle: s.cycle, go, still };
}

function step(p: { beat: number; cycle: number; round: number }, beat: number, restart = false) {
  return { beat, cycle: beat === 0 || restart ? p.cycle + 1 : p.cycle, round: p.round + 1 };
}
