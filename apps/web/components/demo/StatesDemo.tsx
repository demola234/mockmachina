'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { calm, rise, springEase, useCalm } from '@/lib/motion';
import { AppCard, type CardActions } from './AppCard';
import { Cast } from './cast';
import { PAID_WITH, REPLIES, ROUTES, SCENES, TINT, index, where, type Message } from './data';
import { DotField } from './dots';
import { arrive, initial, isEmail, next, type DemoState } from './state';

/** Counts a money amount up from zero, once, when it mounts. */
function CountUp({ to, prefix }: { to: number; prefix: string }) {
  const still = useCalm();
  const [n, setN] = useState(0);
  useEffect(() => {
    if (still) return;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, Math.max(0, (now - t0 - 200) / 1200));
      setN(Math.round(to * (1 - (1 - k) ** 4)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, still]);
  return <>{prefix + (still ? to : n).toLocaleString('en-US')}</>;
}

/**
 * The product, in miniature: pick a route and a state (or flick the sticker) and the app
 * on the right gets that response on its next request. It plays by itself while it's on
 * screen and nobody is using it.
 */
export function StatesDemo() {
  const [s, setS] = useState<DemoState>(initial);
  const field = useRef<HTMLDivElement>(null);
  const dots = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const app = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLDivElement>(null);
  const msgs = useRef<HTMLDivElement>(null);
  const cast = useRef<Cast | null>(null);
  const dotField = useRef<DotField | null>(null);
  const timers = useRef<Record<'busy' | 'reply' | 'retry' | 'line', ReturnType<typeof setTimeout> | undefined>>({ busy: undefined, reply: undefined, retry: undefined, line: undefined });
  const said = useRef(0);
  const still = useCalm();

  const R = ROUTES[s.route]!;
  const cur = R.states[s.st]!;
  const scene = cur.scene;
  const [ground, ink, smallLine, big] = SCENES[scene];
  const at = index(s.route, s.st);

  // someone is using it: autoplay waits (see .panel[data-busy] .tick)
  const busy = useCallback((ms = 9000) => {
    const e = stage.current;
    if (!e) return;
    e.dataset.busy = '1';
    clearTimeout(timers.current.busy);
    timers.current.busy = setTimeout(() => delete e.dataset.busy, ms);
  }, []);

  const visit = useCallback(
    (route: number, st: number, extra?: Partial<DemoState>) => {
      busy();
      if (app.current?.contains(document.activeElement)) app.current.focus({ preventScroll: true });
      setS((p) => arrive(p, route, st, extra));
    },
    [busy]
  );

  const reply = useCallback(() => {
    clearTimeout(timers.current.reply);
    timers.current.reply = setTimeout(() => {
      said.current += 1;
      const m: Message = [REPLIES[said.current % 3]!, false];
      setS((p) => ({ ...p, thread: [...p.thread, m].slice(-12) }));
    }, 1300);
  }, []);

  const pick = (route: number, st: number) => setS((p) => arrive(p, route, st));

  // the sticker cast and the dot field live outside React; they're driven from here
  useEffect(() => {
    const c = new Cast(actor.current!, 0, (i) => visit(...where(i)), () => busy());
    cast.current = c;
    const d = new DotField(field.current!, dots.current!);
    dotField.current = d;
    const t = timers.current;
    return () => {
      c.destroy();
      d.stop();
      Object.values(t).forEach(clearTimeout);
    };
  }, [busy, visit]);

  useEffect(() => {
    if (cast.current) cast.current.still = still;
  }, [still]);

  // only animate (and autoplay) while it's on screen
  useEffect(() => {
    if (still) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        dotField.current?.run(e.isIntersecting);
        if (e.intersectionRatio > 0.3) stage.current!.dataset.on = '1';
        else delete stage.current!.dataset.on;
      },
      { threshold: [0, 0.12, 0.35] }
    );
    io.observe(field.current!);
    return () => {
      io.disconnect();
      dotField.current?.run(false);
    };
  }, [still]);

  // a new state: the sticker walks over, the response and the screen slide in
  const prev = useRef({ at, route: s.route, st: s.st, queue: s.queue.length });
  useLayoutEffect(() => {
    const p = prev.current;
    prev.current = { at, route: s.route, st: s.st, queue: s.queue.length };
    if (p.at === at) return;
    const t = timers.current;
    clearTimeout(t.reply);
    clearTimeout(t.retry);
    clearTimeout(t.line);
    cast.current?.show(at, s.auto || at > p.at ? 1 : -1);
    if (s.route === 2 && s.st === 0) cast.current?.after(0.45, () => cast.current?.hopUp());
    if (s.route === 3 && s.st === 0 && p.queue > 0 && s.queue.length === 0) reply();
    if (calm()) return;
    const q = (k: string) => stage.current!.querySelectorAll(k);
    // content slides in from the side you moved towards; the last route wraps forward to the first
    const step = s.route !== p.route ? s.route - p.route : s.st - p.st;
    const dir = step > 0 || (s.auto && s.route !== p.route) ? 1 : -1;
    rise(q('[data-line]'), 18, 0, 26 * dir);
    dotField.current?.ripple();
    const fill = 'backwards';
    const card = springEase(0.4, 0.88);
    const row = springEase(0.42, 0.84);
    const fade = springEase(0.3, 1);
    q('[data-card]').forEach((e) => e.animate([{ transform: 'translateY(46px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { ...card, delay: 50, fill }));
    q('[data-card] [data-in]').forEach((e, i) => e.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { ...row, delay: 90 + i * 45, fill }));
    q('.app [data-in]:not([data-card] *)').forEach((e) => e.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { ...fade, fill }));
    q('[data-big]').forEach((e) => e.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { ...fade, delay: 40, fill }));
  }, [at, s.route, s.st, s.auto, s.queue.length, reply]);

  // the sticker reacts to what happens in the app
  const lastNote = useRef(s.note);
  useEffect(() => {
    if (s.note !== lastNote.current && /^(No match|Declined|Enter)/.test(s.note)) cast.current?.refuse();
    lastNote.current = s.note;
  }, [s.note]);
  const lastInvites = useRef(s.invites);
  const lastThread = useRef(s.thread);
  useEffect(() => {
    if (s.invites !== lastInvites.current || (s.thread !== lastThread.current && s.route === 3)) cast.current?.hopUp(true);
    lastInvites.current = s.invites;
    lastThread.current = s.thread;
  }, [s.invites, s.thread, s.route]);
  useEffect(() => {
    if (msgs.current) msgs.current.scrollTop = msgs.current.scrollHeight;
  }, [s.thread, s.queue]);

  const act: CardActions = {
    type: (key, value) => {
      busy(20000);
      setS((p) => ({ ...p, [key]: value, note: '' }));
    },
    togglePerson: (i) => {
      busy();
      setS((p) => ({ ...p, open: i === p.open ? -1 : i }));
    },
    more: () => {
      busy();
      setS((p) => ({ ...p, more: !p.more, open: -1 }));
    },
    invite: () => {
      busy();
      setS((p) => (isEmail(p.email) ? { ...p, invites: [...p.invites, p.email.trim()].slice(-3), email: '', note: 'Invite sent' } : { ...p, note: 'Enter an email first' }));
    },
    signIn: () => {
      busy();
      if (isEmail(s.login)) visit(0, 0, { more: false });
      else setS((p) => ({ ...p, note: 'Enter your email' }));
    },
    search: () => {
      busy();
      if (s.order.replace(/\D/g, '') === '1042') visit(1, 0);
      else setS((p) => ({ ...p, note: 'No match. Try 1042' }));
    },
    pickCard: (i) => {
      busy();
      setS((p) => ({ ...p, card: i, note: '' }));
    },
    pay: () => {
      busy();
      if (s.card === 0) setS((p) => ({ ...p, note: 'Declined again' }));
      else visit(2, 0, { paidWith: PAID_WITH[s.card]! });
    },
    toOrder: () => visit(1, 0),
    toChat: () => visit(3, 0),
    retry: () => {
      if (s.trying) return;
      busy();
      setS((p) => ({ ...p, trying: true }));
      const route = s.route;
      timers.current.retry = setTimeout(() => visit(route, 0), 800);
    },
    say: () => {
      const t = s.draft.trim().slice(0, 120);
      busy(14000);
      if (!t) return;
      if (s.st === 1) {
        // offline: the message waits, the line comes back, then it goes out
        setS((p) => ({ ...p, queue: [...p.queue, t].slice(-2), draft: '' }));
        clearTimeout(timers.current.line);
        timers.current.line = setTimeout(() => visit(3, 0), 2600);
      } else {
        const m: Message = [t, true];
        setS((p) => ({ ...p, thread: [...p.thread, m].slice(-12), draft: '' }));
        reply();
      }
    }
  };

  const n = R.states.length;
  return (
    <section id="states" className="up" aria-label="Try the mock" style={{ animationDelay: '.3s', padding: '0 clamp(12px, 2vw, 24px)' }}>
      <div className="field" ref={field} onPointerMove={(e) => dotField.current?.pointer(e.nativeEvent)} onPointerLeave={() => dotField.current?.pointer(null)}>
        <canvas ref={dots} aria-hidden="true" style={{ position: 'absolute', top: 0, left: 0, imageRendering: 'pixelated' }} />
        <div aria-hidden="true" className="gaps" />
        <div
          className="panel"
          ref={stage}
          onPointerMove={(e) => {
            if (e.pointerType !== 'mouse' || !actor.current) return;
            const b = actor.current.getBoundingClientRect();
            const c = (v: number) => Math.max(-1, Math.min(1, v));
            cast.current?.look(c((e.clientX - b.left - b.width / 2) / 260), c((e.clientY - b.top - b.height / 2) / 220));
          }}
          onPointerLeave={() => cast.current?.look(0, 0)}
        >
          <div className="routes">
            <div className="routes-name">shop-app</div>
            {ROUTES.map((r, i) => (
              <button key={r.path} type="button" className="press route" aria-pressed={i === s.route} onClick={() => pick(i, 0)} style={{ background: i === s.route ? '#343438' : 'transparent' }}>
                <span style={{ width: 40, color: TINT[r.method] }}>{r.method}</span>
                {r.path}
              </button>
            ))}
          </div>
          <div className="code">
            <div className="tabs" role="group" aria-label="State" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
              <div className="glide" aria-hidden="true" style={{ width: `calc((100% - 8px) / ${n})`, transform: `translateX(${s.st * 100}%)` }}>
                {/* the hidden timer for autoplay: when it runs out, the next state plays */}
                <span className="tick" onAnimationEnd={() => setS(next)} style={{ animationName: 'tk' + at }} />
              </div>
              {R.states.map((t, i) => (
                <button key={t.name} type="button" className="press tab" aria-pressed={i === s.st} onClick={() => pick(s.route, i)} style={{ color: i === s.st ? '#ffffff' : '#a8a8ad' }}>
                  {t.name}
                </button>
              ))}
            </div>
            <div className="json" aria-live={s.auto ? 'off' : 'polite'}>
              <div data-line="" style={{ color: /^[12]\d\d /.test(cur.status) ? '#86dfa8' : '#ff9db0' }}>
                {cur.status}
              </div>
              <div style={{ margin: '8px 0 0', color: '#d4d4d8' }}>
                {cur.body.split('\n').map((t, i) => (
                  <div key={at + ':' + i} data-line="" style={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {t}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="app" ref={app} tabIndex={-1} role="group" aria-label={`MockMachina demo app showing the ${R.screen} screen, ${cur.name}`} style={{ background: ground, color: ink }}>
            <div className="app-bar">
              <span>{scene === 'lost' ? 'Orders' : R.screen}</span>
              <span>MockMachina</span>
            </div>
            <div className="app-body">
              <div className="app-head">
                <div data-in="" style={{ fontSize: 15, fontWeight: 500 }}>
                  {scene === 'empty' && s.invites.length ? s.invites.length + ' invited' : smallLine}
                </div>
                <div className="big" data-big="" style={{ marginTop: 3, textWrap: 'balance' }}>
                  {scene === 'paid' ? <CountUp key={at} to={48500} prefix="₦" /> : big}
                </div>
              </div>
              <div ref={actor} className="actor" />
              <AppCard key={scene} scene={scene} s={s} act={act} msgs={msgs} />
            </div>
          </div>
        </div>
      </div>
      <p className="hint">Flick the sticker or pick a state. The app gets it on the next request.</p>
    </section>
  );
}

