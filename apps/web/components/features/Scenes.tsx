'use client';

import type { ReactNode, Ref } from 'react';
import { Icon, Stat } from '@/components/icon';
import { TINT } from '@/components/demo/data';
import { useScene } from '@/lib/use-scene';

const Spin = () => <span className="spin" />;

/** One feature: words on the left with a button that moves the story along, the scene on the right. */
function Feature({ id, ref, title, body, button, onButton, mode, label, children }: { id: string; ref: Ref<HTMLElement>; title: string; body: string; button: string; onButton: () => void; mode: string; label: string; children: ReactNode }) {
  return (
    <article className="row feat" data-scene={id} ref={ref}>
      <div>
        <h3 data-play="" className="h3">
          {title}
        </h3>
        <p className="lede">{body}</p>
        <button type="button" className="act press" onClick={onButton}>
          {button}
        </button>
      </div>
      <div>
        <div className={`ui ${id} ${mode}`} role="img" aria-label={label}>
          <div className="win">{children}</div>
        </div>
      </div>
    </article>
  );
}

/** Two layered children; one shows. Used to swap a status without the row jumping. */
function Swap({ on, off, end }: { on: ReactNode; off: ReactNode; end?: boolean }) {
  return (
    <span className={end ? 'sw end' : 'sw'}>
      <span className="x0">{off}</span>
      <span className="x1">{on}</span>
    </span>
  );
}

export function ReviewScene() {
  const { ref, beat, go } = useScene<HTMLElement>([5200, 3000], 0);
  return (
    <Feature
      id="rv"
      ref={ref}
      title="Breaking changes caught in review"
      body="Rename a field the app reads and the check fails until a frontend owner approves."
      button={beat ? 'Approved' : 'Approve'}
      onButton={() => go()}
      mode={beat ? 'on' : 'off'}
      label="A pull request renames a field. The contract check fails until the frontend owner approves."
    >
      <div className="pan">
        <div className="ln" style={{ minHeight: 52 }}>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#a78bff" strokeWidth="1.6" style={{ flex: 'none' }}>
            <circle cx="4" cy="3.5" r="1.8" />
            <circle cx="4" cy="12.5" r="1.8" />
            <circle cx="12" cy="12.5" r="1.8" />
            <path d="M4 5.3v5.4M12 10.7V7a3 3 0 00-3-3H7.5" />
          </svg>
          <b className="gr">Rename name to fullName</b>
          <span className="mono wide">#128</span>
        </div>
        <div className="mono diff">
          <div>GET /users</div>
          <div className="d1 del">-  &quot;name&quot;: string</div>
          <div className="d2 add">+  &quot;fullName&quot;: string</div>
        </div>
        <div className="ln">
          <Swap
            off={
              <span className="sw">
                <span className="late">
                  <span style={{ display: 'flex', color: '#f2917f' }}>
                    <Icon name="cross" size={18} />
                  </span>
                </span>
                <Spin />
              </span>
            }
            on={
              <span style={{ display: 'flex', color: '#6fd69a' }}>
                <Icon name="check" size={18} />
              </span>
            }
          />
          <b>Contract check</b>
          <span className="gr" />
          <Swap end off={<span className="late" style={{ display: 'block', color: '#ff9db0' }}>Team reads name</span>} on={<span style={{ color: '#8fe3b0' }}>Accepted</span>} />
        </div>
      </div>
      <div className="ln">
        <span className="ic" style={{ flex: 'none', background: '#3a2a6b', color: '#cbbcff', fontSize: 10, fontWeight: 600 }}>
          ML
        </span>
        <b>Mei Lin</b>
        <span className="wide">Frontend owner</span>
        <span className="gr" />
        <Swap
          end
          off={
            <Stat icon="wait" color="#f5c065">
              Needs review
            </Stat>
          }
          on={
            <Stat icon="check" color="#6fd69a">
              Approved
            </Stat>
          }
        />
      </div>
    </Feature>
  );
}

const GRID: [route: string, states: [string, string, string?]][] = [
  ['/users', ['success', 'empty', 'signed out']],
  ['/orders/:id', ['success', 'not found', 'error']],
  ['/checkout', ['success', 'declined', 'error']],
  ['/chat', ['connected', 'dropped']]
];

export function CoverageScene() {
  const { ref, beat, go } = useScene<HTMLElement>([4600, 3400], 0);
  return (
    <Feature
      id="cv"
      ref={ref}
      title="Know what you haven't built"
      body="Coverage shows which states your app has never shown, before your users find them."
      button={beat ? 'Reset' : 'Show declined'}
      onButton={() => go()}
      mode={beat ? 'on' : 'off'}
      label="A coverage grid of routes and states. One state, a declined card, has never been shown."
    >
      <div className="pan">
        <div className="ln" style={{ minHeight: 54 }}>
          <b>Coverage</b>
          <span className="gr" />
          <span>{(beat ? 11 : 10) + ' of 11 states seen'}</span>
        </div>
        <div className="bar" style={{ margin: '0 16px' }}>
          <span className="fillb" />
        </div>
        <div className="grid">
          {GRID.map(([route, states], row) => [
            <span key={route} className="mono cell-route">
              {route}
            </span>,
            ...[0, 1, 2].map((i) => {
              const name = states[i];
              if (!name) return <span key={route + i} />;
              if (route === '/checkout' && name === 'declined')
                return (
                  <span key={route + i} className="cell hole">
                    {name}
                  </span>
                );
              // cells light up in reading order
              const delay = ((row * 3 + i) * 0.13).toFixed(2);
              return (
                <span key={route + i} className="cell" style={{ animationDelay: delay + 's' }}>
                  {name}
                </span>
              );
            })
          ])}
        </div>
      </div>
      <div className="ln">
        <Swap off={<span style={{ color: '#ffc27a' }}>Your app has never shown a declined card</span>} on={<span style={{ color: '#8fe3b0' }}>Every state has been on screen</span>} />
      </div>
    </Feature>
  );
}

const DEVICE_ICON = 'M6 2h6a1 1 0 011 1v12a1 1 0 01-1 1H6a1 1 0 01-1-1V3a1 1 0 011-1zM8 13.5h2';
const TICK_ICON = 'M3 9.5l4 4 8-9';
const PR_ICON = 'M5 6v6M13 12V8a2 2 0 00-2-2H9M5 3.5a1 1 0 110 2 1 1 0 010-2zM5 12.5a1 1 0 110 2 1 1 0 010-2zM13 12.5a1 1 0 110 2 1 1 0 010-2z';

function Who({ w, icon, name, sub, state }: { w: string; icon: string; name: string; sub: string; state: string }) {
  return (
    <div className={`ln who ${w}`}>
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#c9c9ce" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
        <path d={icon} />
      </svg>
      <b>{name}</b>
      <span className="gr wide">{sub}</span>
      <span className="gr" style={{ flex: '0 1 auto', marginLeft: 'auto', color: '#8fe3b0' }}>
        {state}
      </span>
    </div>
  );
}

export function DeployScene() {
  const { ref, beat, go } = useScene<HTMLElement>([2300, 5200], 1);
  return (
    <Feature
      id="dp"
      ref={ref}
      title="A real URL when you need one"
      body="Deploy the mock to its own subdomain. Every pull request gets a preview."
      button={beat ? 'Deploy again' : 'Deploying'}
      onButton={() => go(0)}
      mode={beat ? 'on' : 'off'}
      label="The mock deploys to its own address, then a phone, CI and a pull request connect to it."
    >
      <div className="pan">
        <div style={{ padding: '18px 16px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <b>shop-app</b>
            <Swap
              end
              off={
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Spin />
                  Deploying
                </span>
              }
              on={
                <Stat icon="check" color="#6fd69a">
                  Live
                </Stat>
              }
            />
          </div>
          <div className="url">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#c9c9ce" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
              <path d="M5 8V6a4 4 0 018 0v2M4 8h10v7H4z" />
            </svg>
            <span className="mono">shop-app.mockmachina.dev</span>
          </div>
          <div className="bar" style={{ marginTop: 14, overflow: 'hidden' }}>
            <span className="fillb" />
          </div>
        </div>
        <Who w="w1" icon={DEVICE_ICON} name="Phone" sub="Same mock, off your laptop" state="Connected" />
        <Who w="w2" icon={TICK_ICON} name="CI" sub="Tests run against it" state="Passing" />
      </div>
      <Who w="w3" icon={PR_ICON} name="Pull request #128" sub="Its own preview" state="Ready" />
    </Feature>
  );
}

type Draft = [method: string, path: string, states: string];
const IDEAS: [ask: string, drafts: [Draft, Draft, Draft]][] = [
  ['Let shoppers save items to a wishlist', [['GET', '/wishlist', 'success, empty'], ['POST', '/wishlist', 'success, sold out'], ['DEL', '/wishlist/:id', 'success, not found']]],
  ['Let support refund part of an order', [['GET', '/refunds', 'success, empty'], ['POST', '/refunds', 'success, too late'], ['GET', '/refunds/:id', 'pending, paid']]],
  ['Show riders their jobs for today', [['GET', '/jobs', 'success, empty'], ['PUT', '/jobs/:id', 'success, taken'], ['WS', '/jobs/live', 'connected, dropped']]]
];
const SKELETON = [96, 150, 120];

export function DraftScene() {
  const { ref, beat, cycle, go, still } = useScene<HTMLElement>([2100, 650, 650, 650, 4200], 4);
  // the scene starts finished on the first idea; each restart drafts the next one
  const [ask, drafts] = IDEAS[cycle % IDEAS.length]!;
  return (
    <Feature
      id="dr"
      ref={ref}
      title="Draft with AI"
      body="Describe the endpoint in a sentence. Nothing merges without your review."
      button="Try another"
      onButton={() => (still ? go(4, true) : go(0))}
      mode={'s' + beat}
      label="A sentence becomes three drafted routes that wait for review."
    >
      <div className="pan">
        <div style={{ padding: 16 }}>
          <div className="prompt">
            <span style={{ flex: 1, minWidth: 0, fontSize: 15, color: '#ededed' }}>
              <span className="ask" key={cycle}>
                {ask}
              </span>
            </span>
            <span className="light send">
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#0a0a0a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 13V3M4 7l4-4 4 4" />
              </svg>
            </span>
          </div>
        </div>
        {drafts.map(([method, path, states], i) => (
          <div key={i} style={{ display: 'grid' }}>
            <div className="ln" aria-hidden="true" style={{ gridArea: '1 / 1' }}>
              <i className="bone" style={{ width: 34 }} />
              <i className="bone" style={{ width: SKELETON[i] }} />
            </div>
            <div style={{ gridArea: '1 / 1' }}>
              <div className={`ln rt t${i + 1}`} style={{ background: '#1f1f1f' }}>
                <span className="mono" style={{ flex: 'none', width: 40, color: TINT[method] }}>
                  {method}
                </span>
                <span className="mono gr" style={{ color: '#ededed' }}>
                  {path}
                </span>
                <span className="wide" style={{ fontSize: 13 }}>
                  {states}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="ln" style={{ minHeight: 56 }}>
        <span className="sw">
          <span className="wip" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Spin />
            Drafting
          </span>
          <span className="fin">3 routes drafted, nothing merged</span>
        </span>
        <span className="gr" />
        <span className="fin">
          <Stat icon="wait" color="#f5c065">
            Needs you
          </Stat>
        </span>
      </div>
    </Feature>
  );
}
