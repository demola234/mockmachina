'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { EASE, calm, useCalm } from '@/lib/motion';

const WORDS: [word: string, color: string][] = [
  ['backend', '#ff5c9a'],
  ['API', '#ffb057'],
  ['next sprint', '#45d8ff'],
  ['staging server', '#b08cff']
];

/** "Stop waiting for the ___": the word changes every few seconds, or on click. It waits while hovered. */
export function HeroWord() {
  const [i, setI] = useState(0);
  const btn = useRef<HTMLButtonElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const oldWidth = useRef(0);
  const held = useRef(false);
  const restUntil = useRef(0);
  const still = useCalm();

  const turn = useCallback(() => {
    oldWidth.current = btn.current?.offsetWidth ?? 0;
    setI((n) => (n + 1) % WORDS.length);
  }, []);

  useEffect(() => {
    if (still) return;
    const t = setInterval(() => {
      if (!held.current && Date.now() > restUntil.current && !document.hidden) turn();
    }, 2400);
    return () => clearInterval(t);
  }, [still, turn]);

  const first = useRef(true);
  useLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (calm() || !btn.current || !word.current) return;
    word.current.animate([{ opacity: 0, transform: 'translateY(.55em)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: EASE });
    btn.current.animate([{ width: oldWidth.current + 'px' }, { width: btn.current.offsetWidth + 'px' }], { duration: 420, easing: EASE });
  }, [i]);

  const [text, color] = WORDS[i]!;
  return (
    <button
      type="button"
      ref={btn}
      className="quiet press hero-word"
      aria-label={text + ', show another word'}
      style={{ color }}
      onPointerEnter={() => (held.current = true)}
      onPointerLeave={() => (held.current = false)}
      onClick={() => {
        restUntil.current = Date.now() + 4000;
        turn();
      }}
    >
      <span ref={word} style={{ display: 'inline-block' }}>
        {text}
      </span>
      <svg aria-hidden="true" viewBox="0 0 12 18" style={{ width: '0.24em', height: '0.36em' }} fill="none" stroke="#8a8a90" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 6l4-4 4 4M2 12l4 4 4-4" />
      </svg>
    </button>
  );
}
