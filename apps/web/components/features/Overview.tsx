'use client';

import { useRef } from 'react';
import { TINT } from '@/components/demo/data';
import { useOnScreen } from '@/lib/use-scene';

const IN = ['M250 56V76Q250 90 236 90H94Q80 90 80 104V126', 'M250 56V126', 'M250 56V76Q250 90 264 90H406Q420 90 420 104V126'];
const OUT = ['M80 172V194Q80 208 94 208H236Q250 208 250 222V244', 'M250 172V244', 'M420 172V194Q420 208 406 208H264Q250 208 250 222V244'];
const NODES: [x: number, label: string, dot: string][] = [
  [6, 'Mock server', '#ffb057'],
  [176, 'Your tests', '#b08cff'],
  [346, 'PR check', '#45d8ff']
];

/** .mockmachina/ feeds the mock server, the tests and the PR check, which all feed your app. Light runs along the wires. */
function ContractWire() {
  return (
    <svg className="wire" role="img" aria-label="One contract feeds the mock server, the tests and the pull request check, and all three keep your app honest" viewBox="0 0 500 300">
      <defs>
        <linearGradient id="mmhot" gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="440" y2="0">
          <stop stopColor="#ffb052" />
          <stop offset=".5" stopColor="#ec1496" />
          <stop offset="1" stopColor="#28d7ff" />
        </linearGradient>
      </defs>
      {[...IN, ...OUT].map((d) => (
        <path key={d} d={d} />
      ))}
      {IN.map((d, i) => (
        <path key={'hi' + d} className={`hot w${i + 1}`} d={d} />
      ))}
      {OUT.map((d, i) => (
        <path key={'ho' + d} className={`hot out w${i + 1}`} d={d} />
      ))}
      <rect x="162" y="10" width="176" height="46" rx="14" fill="#17171a" stroke="#34343a" />
      <circle cx="184" cy="33" r="5" fill="#ff5c9a" />
      <text x="198" y="38.5" fontSize="15" fill="#ededed" style={{ fontFamily: 'var(--mono)' }} fontWeight="500">
        .mockmachina/
      </text>
      {NODES.map(([x, label, dot]) => (
        <g key={label}>
          <rect x={x} y="126" width="148" height="46" rx="14" fill="#17171a" stroke="#34343a" />
          <circle cx={x + 22} cy="149" r="5" fill={dot} />
          <text x={x + 36} y="154.5" fontSize="15" fill="#ededed" style={{ fontFamily: 'var(--sans)' }} fontWeight="500">
            {label}
          </text>
        </g>
      ))}
      <rect x="184" y="244" width="132" height="46" rx="23" fill="#ededed" />
      <text x="250" y="272.5" textAnchor="middle" fontSize="15" fill="#0a0a0a" style={{ fontFamily: 'var(--sans)' }} fontWeight="600">
        Your app
      </text>
    </svg>
  );
}

const LOG: [method: string, path: string, code: number, state: string][] = [
  ['GET', '/users', 200, 'success'],
  ['POST', '/checkout', 402, 'declined'],
  ['GET', '/orders/1042', 200, 'success'],
  ['WS', '/chat', 101, 'connected'],
  ['GET', '/users', 200, 'empty'],
  ['GET', '/orders/9', 404, 'not found'],
  ['POST', '/checkout', 201, 'success'],
  ['GET', '/users', 401, 'unauthorized']
];

/** Two commands, then requests scrolling past. The log repeats its first four lines so the loop is seamless. */
function Terminal() {
  return (
    <div className="term">
      <div aria-hidden="true" className="term-bar">
        <i style={{ background: '#ff5f57' }} />
        <i style={{ background: '#febc2e' }} />
        <i style={{ background: '#28c840' }} />
        <span>~/shop-app</span>
      </div>
      <div data-play="term" className="term-body">
        <div>
          <span className="prompt-sign">$ </span>
          <span data-cmd="" className="cmd">
            mockmachina init
          </span>
        </div>
        <div data-out="">
          <span className="ok">✓ </span>Created .mockmachina/ with an example route
        </div>
        <div>
          <span className="prompt-sign">$ </span>
          <span data-cmd="" className="cmd">
            mockmachina start
          </span>
        </div>
        <div data-out="">
          <span className="ok">✓ </span>Mock running on localhost:4001
        </div>
        <div data-out="">
          <span className="ok">✓ </span>Dashboard at the same address, in your browser
        </div>
        <div aria-hidden="true" className="term-log">
          <div className="log">
            {[...LOG, ...LOG.slice(0, 4)].map(([method, path, code, state], i) => (
              <div key={i} className="log-row">
                <span style={{ flex: 'none', width: 36, color: TINT[method] }}>{method}</span>
                <span className="log-path">{path}</span>
                <span style={{ flex: 'none', color: code < 400 ? '#86dfa8' : '#ff9db0' }}>{code}</span>
                <span style={{ flex: 'none', width: 98 }}>{state}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Overview() {
  const ref = useRef<HTMLDivElement>(null);
  useOnScreen(ref);
  return (
    <div className="row pair feat" data-scene="top" ref={ref}>
      <div>
        <div>
          <h3 data-play="" className="h3">
            One contract feeds everything
          </h3>
          <p className="lede">Your mock server, your tests and your pull request check all read the same files.</p>
        </div>
        <ContractWire />
      </div>
      <div>
        <div>
          <h3 data-play="" className="h3">
            Two commands to a running mock
          </h3>
          <p className="lede">Start it, point your app at it, and watch the requests come in.</p>
        </div>
        <Terminal />
      </div>
    </div>
  );
}
