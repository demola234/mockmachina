import { CHAT, PAID_WITH, ROUTES, type Message } from './data';

export type DemoState = {
  /** The route and state picked; the app shows that state's screen. */
  route: number;
  st: number;
  /** Autoplay moved here, not the visitor. */
  auto: boolean;
  /** A message under the card, replacing its default note. */
  note: string;
  /** The team member opened on the Team screen, or -1. */
  open: number;
  /** Page 2 of the team. */
  more: boolean;
  email: string;
  invites: string[];
  login: string;
  order: string;
  draft: string;
  thread: Message[];
  /** Messages typed while the socket was down; they go out when it's back. */
  queue: string[];
  card: number;
  paidWith: string;
  trying: boolean;
};

export const initial: DemoState = {
  route: 0,
  st: 0,
  auto: true,
  note: '',
  open: -1,
  more: false,
  email: '',
  invites: [],
  login: 'amara@shop.app',
  order: '1024',
  draft: '',
  thread: CHAT,
  queue: [],
  card: 1,
  paidWith: PAID_WITH[0]!,
  trying: false
};

/** Go to a route and state: a new request, so the screen's own leftovers are cleared. */
export function arrive(s: DemoState, route: number, st: number, extra: Partial<DemoState> = {}): DemoState {
  const n: DemoState = { ...s, auto: false, ...extra, route, st, note: '', open: -1, trying: false };
  // back online: queued messages go out
  if (route === 3 && st === 0 && n.queue.length) return { ...n, thread: [...n.thread, ...n.queue.map((t): Message => [t, true])].slice(-12), queue: [] };
  return n;
}

/** Autoplay: the next state, wrapping to the next route. */
export function next(s: DemoState): DemoState {
  const last = s.st + 1 >= ROUTES[s.route]!.states.length;
  const reset = { paidWith: PAID_WITH[0]!, card: 1, more: false, auto: true };
  return last ? arrive(s, (s.route + 1) % ROUTES.length, 0, reset) : arrive(s, s.route, s.st + 1, reset);
}

export const isEmail = (v: string): boolean => /^\S+@\S+\.\S+$/.test(v.trim());
