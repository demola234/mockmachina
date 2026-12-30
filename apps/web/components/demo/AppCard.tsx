'use client';

import type { KeyboardEvent, ReactNode } from 'react';
import { Icon, Stat } from '@/components/icon';
import { CARDS, MORE_PEOPLE, NOTES, PEOPLE, type Scene } from './data';
import type { DemoState } from './state';

/** What the card's controls do; every one is either a state change or a new request. */
export type CardActions = {
  type: (key: 'email' | 'login' | 'order' | 'draft', value: string) => void;
  togglePerson: (i: number) => void;
  more: () => void;
  invite: () => void;
  signIn: () => void;
  search: () => void;
  pickCard: (i: number) => void;
  pay: () => void;
  toOrder: () => void;
  toChat: () => void;
  retry: () => void;
  say: () => void;
};

const onEnter = (f: () => void) => (e: KeyboardEvent) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    f();
  }
};

function Shell({ children, foot }: { children: ReactNode; foot: ReactNode }) {
  return (
    <div className="shl" data-card="">
      <div className="pnl">{children}</div>
      {foot}
    </div>
  );
}

function Foot({ status, action, label }: { status: ReactNode; action: () => void; label: string }) {
  return (
    <div className="ft">
      <span role="status">{status}</span>
      <button type="button" className="cta" onClick={action}>
        {label}
      </button>
    </div>
  );
}

function Field(props: { label: string; type: 'email' | 'text'; aria: string; placeholder: string; value: string; onChange: (v: string) => void; onEnter: () => void }) {
  return (
    <div data-in="" style={{ padding: '14px 13px 15px' }}>
      <span className="lab" aria-hidden="true">
        {props.label}
      </span>
      <input
        className="in"
        type={props.type}
        aria-label={props.aria}
        placeholder={props.placeholder}
        autoComplete="off"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        onKeyDown={onEnter(props.onEnter)}
      />
    </div>
  );
}

function Row({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="rw" data-in="">
      <span className="gr">{name}</span>
      {children}
    </div>
  );
}

function Step({ name, when, done }: { name: string; when: string; done: boolean }) {
  return (
    <div className="rw" data-in="">
      <span className={done ? undefined : 'mu'} style={{ display: 'flex' }}>
        <Icon name={done ? 'check' : 'wait'} />
      </span>
      <span className="gr">{name}</span>
      <span className="mu">{when}</span>
    </div>
  );
}

function Chat({ s, act, offline, msgs }: { s: DemoState; act: CardActions; offline: boolean; msgs: React.Ref<HTMLDivElement> }) {
  return (
    <div className="shl" data-card="">
      <div className="pnl msgs" ref={msgs}>
        {s.thread.map(([t, mine], i) => (
          <span key={i} className={(mine ? 'bub me' : 'bub') + (i > 2 ? ' nw' : '')} data-in="">
            {t}
          </span>
        ))}
        {offline &&
          s.queue.map((t, i) => (
            <span key={'q' + i} style={{ display: 'contents' }}>
              <span className="bub me nw" data-in="">
                {t}
              </span>
              <span className="nw" style={{ alignSelf: 'flex-end', fontSize: 13 }}>
                <Stat icon="wait">Waiting to send</Stat>
              </span>
            </span>
          ))}
      </div>
      <div className="ft" style={{ paddingLeft: 5 }}>
        <input
          className="in"
          type="text"
          aria-label="Message Amara"
          placeholder="Message Amara"
          autoComplete="off"
          value={s.draft}
          onChange={(e) => act.type('draft', e.target.value)}
          onKeyDown={onEnter(act.say)}
        />
        <button type="button" className="cta" aria-label="Send" onClick={act.say} style={{ width: 38, padding: 0 }}>
          <Icon name="up" />
        </button>
      </div>
    </div>
  );
}

/** The card under the sticker: what the app shows for this screen. */
export function AppCard({ scene, s, act, msgs }: { scene: Scene; s: DemoState; act: CardActions; msgs: React.Ref<HTMLDivElement> }) {
  const note = s.note || NOTES[scene] || '';
  switch (scene) {
    case 'team': {
      const crew = s.more ? MORE_PEOPLE : PEOPLE;
      return (
        <Shell foot={<Foot status={s.more ? 'Page 2 of 2' : 'Page 1 of 2'} action={act.more} label={s.more ? 'Back' : 'Next page'} />}>
          {crew.map(([name, role], i) => {
            const open = i === s.open;
            return (
              <button key={name} type="button" className="rw tap" data-in="" aria-expanded={open} onClick={() => act.togglePerson(i)} style={{ minHeight: 52 }}>
                <span className="av">
                  {name
                    .split(' ')
                    .map((w) => w[0])
                    .join('')}
                </span>
                <span className="gr">
                  {name}
                  <br />
                  <span className="mu" style={{ fontWeight: 400, fontSize: 13 }}>
                    {open ? name.split(' ')[0]!.toLowerCase() + '@shop.app' : role}
                  </span>
                </span>
                <span className="mu" style={{ display: 'flex', transition: 'transform .2s', transform: open ? 'rotate(90deg)' : 'none' }}>
                  <Icon name="chevron" />
                </span>
              </button>
            );
          })}
        </Shell>
      );
    }
    case 'empty':
      return (
        <Shell foot={<Foot status={note} action={act.invite} label="Invite" />}>
          {s.invites.map((t, i) => (
            <div key={i} className="rw nw">
              <span className="gr" style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {t}
              </span>
              <Stat icon="check">Invited</Stat>
            </div>
          ))}
          <Field label="Invite by email" type="email" aria="Email to invite" placeholder="name@shop.app" value={s.email} onChange={(v) => act.type('email', v)} onEnter={act.invite} />
        </Shell>
      );
    case 'locked':
      return (
        <Shell foot={<Foot status={note} action={act.signIn} label="Sign in" />}>
          <Field label="Email" type="email" aria="Email" placeholder="name@shop.app" value={s.login} onChange={(v) => act.type('login', v)} onEnter={act.signIn} />
        </Shell>
      );
    case 'order':
      return (
        <Shell foot={<Foot status="2 items, ₦48,500" action={act.toChat} label="Message rider" />}>
          <Step name="Placed" when="Mon" done />
          <Step name="Packed" when="Tue" done />
          <Step name="Shipped" when="Today" done />
          <Step name="Delivered" when="Friday" done={false} />
        </Shell>
      );
    case 'lost':
      return (
        <Shell foot={<Foot status={note} action={act.search} label="Search" />}>
          <Field label="Order number" type="text" aria="Order number" placeholder="1042" value={s.order} onChange={(v) => act.type('order', v)} onEnter={act.search} />
        </Shell>
      );
    case 'paid':
      return (
        <Shell foot={<Foot status="Receipt sent" action={act.toOrder} label="Track order" />}>
          <Row name="Order">
            <span className="mu">1043</span>
          </Row>
          <Row name="Paid with">
            <span className="mu">{s.paidWith}</span>
          </Row>
          <Row name="Arrives">
            <span className="mu">Friday</span>
          </Row>
          <Row name="Status">
            <Stat icon="check">Paid</Stat>
          </Row>
        </Shell>
      );
    case 'declined':
      return (
        <Shell foot={<Foot status={note} action={act.pay} label="Pay" />}>
          <div role="radiogroup" aria-label="Pay with">
            {CARDS.map((name, i) => {
              const on = i === s.card;
              return (
                <button key={name} type="button" role="radio" aria-checked={on} className="rw tap" data-in="" onClick={() => act.pickCard(i)}>
                  <i style={{ flex: 'none', boxSizing: 'border-box', width: 16, height: 16, borderRadius: 8, border: on ? '5px solid #050505cc' : '1.5px solid #05050573' }} />
                  <span className="gr">{name}</span>
                  {i === 0 && <Stat icon="cross">Declined</Stat>}
                </button>
              );
            })}
          </div>
        </Shell>
      );
    case 'error':
      return (
        <Shell foot={<Foot status="Nothing was lost" action={act.retry} label={s.trying ? 'Trying' : 'Try again'} />}>
          <Row name="Status">
            <Stat icon="cross">500</Stat>
          </Row>
          <Row name="Your changes">
            <Stat icon="check">Saved</Stat>
          </Row>
        </Shell>
      );
    case 'chat':
    case 'dropped':
      return <Chat s={s} act={act} offline={scene === 'dropped'} msgs={msgs} />;
  }
}
