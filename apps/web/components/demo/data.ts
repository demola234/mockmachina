/** The screens the demo app can show; each state of each route lands on one. */
export type Scene = 'team' | 'empty' | 'locked' | 'order' | 'lost' | 'paid' | 'declined' | 'error' | 'chat' | 'dropped';

export type Method = 'GET' | 'POST' | 'WS';

/** One state of a route: its tab name, status line, body and the screen it puts the app on. */
export type State = { name: string; status: string; body: string; scene: Scene };

export type Route = { method: Method; path: string; screen: string; states: State[] };

export const TINT: Record<string, string> = { GET: '#86dfa8', POST: '#ffb057', PUT: '#ffb057', DEL: '#ff9db0', WS: '#7fe3ff' };

/** Each screen: background, ink, small line, headline. */
export const SCENES: Record<Scene, [ground: string, ink: string, small: string, big: string]> = {
  team: ['#ffffff', '#0b0b0c', '5 people', 'Your team'],
  empty: ['#0b0b0c', '#ffffff', '0 people', 'No one here yet'],
  locked: ['#0b0b0c', '#ffffff', 'Signed out', 'Your session expired'],
  order: ['#ffffff', '#0b0b0c', 'Arrives Friday', 'On its way'],
  lost: ['#0b0b0c', '#ffffff', 'Check the number', 'No such order'],
  paid: ['#ffffff', '#0b0b0c', 'Payment received', '₦48,500'],
  declined: ['#0b0b0c', '#ffffff', "You haven't been charged", 'Card declined'],
  error: ['#0b0b0c', '#ffffff', "It's us, not you", "This didn't load"],
  chat: ['#ffffff', '#0b0b0c', 'Your rider', 'Amara'],
  dropped: ['#0b0b0c', '#ffffff', 'Connection lost', 'Reconnecting']
};

export const PEOPLE: [name: string, role: string][] = [
  ['Amara Okafor', 'Design'],
  ['Daniel Reyes', 'Backend'],
  ['Mei Lin', 'Mobile']
];
export const MORE_PEOPLE: [name: string, role: string][] = [
  ['Kofi Mensah', 'Research'],
  ['Zainab Bello', 'Support']
];

/** The checkout's payment choices, and how each reads on the receipt. Visa 4242 always declines. */
export const CARDS = ['Visa 4242', 'Bank transfer', 'Add another card'];
export const PAID_WITH = ['Visa 4242', 'Bank transfer', 'New card'];

/** A chat message: text, and whether the viewer sent it. */
export type Message = [text: string, mine: boolean];
export const CHAT: Message[] = [
  ['Hi, are you close?', true],
  ['Just picked it up', false],
  ['On my way', false]
];
export const REPLIES = ['Two minutes away', 'Got it, thanks', 'Look for the blue bike'];

/** The status line under a card, when nothing more specific has happened. */
export const NOTES: Partial<Record<Scene, string>> = {
  empty: "They'll show up here",
  locked: 'We kept your place',
  lost: 'Try 1042',
  declined: 'Total ₦48,500'
};

const ERR = '{\n  "error": "internal"\n}';
const json = (v: unknown) => JSON.stringify(v, null, 2);

export const ROUTES: Route[] = [
  {
    method: 'GET',
    path: '/users',
    screen: 'Team',
    states: [
      {
        name: 'success',
        status: '200 OK',
        body:
          '{\n  "users": [\n' +
          PEOPLE.map((p) => `    { "name": "${p[0]}",\n      "role": "${p[1]}" }`).join(',\n') +
          '\n  ],\n  "nextPage": 2\n}',
        scene: 'team'
      },
      { name: 'empty', status: '200 OK', body: json({ users: [], nextPage: null }), scene: 'empty' },
      { name: 'unauthorized', status: '401 Unauthorized', body: json({ error: 'session_expired' }), scene: 'locked' }
    ]
  },
  {
    method: 'GET',
    path: '/orders/:id',
    screen: 'Order 1042',
    states: [
      { name: 'success', status: '200 OK', body: json({ id: 'ord_1042', status: 'shipped', items: ['Canvas tote', 'Enamel mug'], total: 48500 }), scene: 'order' },
      { name: 'not found', status: '404 Not Found', body: json({ error: 'order_not_found' }), scene: 'lost' },
      { name: 'server error', status: '500 Internal Server Error', body: ERR, scene: 'error' }
    ]
  },
  {
    method: 'POST',
    path: '/checkout',
    screen: 'Checkout',
    states: [
      { name: 'success', status: '201 Created', body: json({ orderId: 'ord_1043', status: 'paid' }), scene: 'paid' },
      { name: 'declined', status: '402 Payment Required', body: json({ error: 'card_declined' }), scene: 'declined' },
      { name: 'server error', status: '500 Internal Server Error', body: ERR, scene: 'error' }
    ]
  },
  {
    method: 'WS',
    path: '/chat',
    screen: 'Amara, rider',
    states: [
      { name: 'connected', status: '101 Switching Protocols', body: json({ type: 'message', from: 'Amara', text: 'On my way' }), scene: 'chat' },
      { name: 'dropped', status: '1006 Connection lost', body: 'The socket closes mid-conversation.', scene: 'dropped' }
    ]
  }
];

/** The states in one row, as the stickers stand: route r, state k is sticker index(r, k). */
export const index = (r: number, k: number): number => ROUTES.slice(0, r).reduce((a, x) => a + x.states.length, 0) + k;

export function where(i: number): [route: number, state: number] {
  let r = 0;
  while (i >= ROUTES[r]!.states.length) i -= ROUTES[r++]!.states.length;
  return [r, i];
}
