'use client';

import { useEffect } from 'react';
import { EASE, calm } from '@/lib/motion';

function play(el: HTMLElement): void {
  if (el.dataset.play === 'term') {
    // type the commands, then show each line of output
    let t = 200;
    el.querySelectorAll<HTMLElement>('[data-cmd],[data-out]').forEach((e) => {
      const o = { delay: t, fill: 'backwards' as const };
      if ('cmd' in e.dataset) {
        const n = e.textContent?.length ?? 0;
        e.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { ...o, duration: n * 45, easing: `steps(${n})` });
        t += n * 45 + 350;
      } else {
        e.animate([{ opacity: 0 }, { opacity: 1 }], { ...o, duration: 160 });
        t += 320;
      }
    });
  } else {
    el.animate([{ opacity: 0, filter: 'blur(8px)', transform: 'translateY(14px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 650, easing: EASE });
  }
}

/**
 * Page-wide motion that belongs to no one component: headings marked data-play come in as
 * they reach the screen, the bar under the header tracks scroll, and the statement (#lit)
 * lights up word by word as you read down.
 */
export function PageEffects() {
  useEffect(() => {
    const prog = document.getElementById('prog');
    const lit = document.getElementById('lit');
    const page = document.getElementById('page');
    let raf = 0;
    const scrolled = () => {
      raf = 0;
      if (!page) return;
      const vh = window.innerHeight;
      const p = page.getBoundingClientRect();
      const room = p.height - vh;
      if (prog) prog.style.transform = `scaleX(${room > 1 ? Math.min(1, Math.max(0, -p.top / room)) : 0})`;
      if (lit) {
        const b = lit.getBoundingClientRect();
        const k = (vh * 0.86 - b.top) / (vh * 0.14 + b.height);
        const words = lit.children;
        for (let i = 0; i < words.length; i++) (words[i] as HTMLElement).style.opacity = calm() || k * words.length > i ? '1' : '0.24';
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(scrolled);
    };
    document.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('resize', onScroll);
    scrolled();

    let io: IntersectionObserver | undefined;
    if (!calm()) {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (!e.isIntersecting) return;
            io?.unobserve(e.target);
            play(e.target as HTMLElement);
          }),
        { threshold: 0.12 }
      );
      document.querySelectorAll('[data-play]').forEach((e) => io!.observe(e));
    }
    return () => {
      document.removeEventListener('scroll', onScroll, { capture: true });
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
      io?.disconnect();
    };
  }, []);
  return null;
}
