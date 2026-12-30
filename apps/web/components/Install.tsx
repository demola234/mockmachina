'use client';

import { useEffect, useRef, useState } from 'react';

const INSTALL: [system: string, command: string][] = [
  ['macOS, Linux', 'brew install demola234/tap/mockmachina'],
  ['Windows', 'scoop bucket add demola234 https://github.com/demola234/scoop-bucket\nscoop install mockmachina'],
  ['Docker', 'docker run --rm -p 4001:4001 -v "$PWD/.mockmachina:/mock/.mockmachina" ghcr.io/demola234/mockmachina']
];

/** Pick your system, copy one command. Windows visitors start on the Windows tab. */
export function Install() {
  const [os, setOs] = useState(0);
  const [copied, setCopied] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    // a browser-only guess at the visitor's system; the server renders macOS first
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (/Win/.test(navigator.platform)) setOs(1);
    return () => clearTimeout(timer.current);
  }, []);

  const copy = async () => {
    let label = 'Copied';
    try {
      await navigator.clipboard.writeText(INSTALL[os]![1]);
    } catch {
      label = 'Select it';
    }
    setCopied(label);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(''), 1800);
  };

  return (
    <>
      <div role="group" aria-label="Your system" className="os-tabs">
        {INSTALL.map(([name], i) => (
          <button
            key={name}
            type="button"
            className="press os-tab"
            aria-pressed={i === os}
            onClick={() => {
              setOs(i);
              setCopied('');
            }}
            style={{ background: i === os ? '#2b2b2f' : 'transparent', color: i === os ? '#ededed' : '#a8a8ad' }}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="beam command">
        <div className="command-text">
          {INSTALL.map(([name, cmd], i) => (
            <code key={name} aria-hidden={i !== os} style={{ visibility: i === os ? 'visible' : 'hidden' }}>
              {cmd}
            </code>
          ))}
        </div>
        <button type="button" className="light press copy" onClick={copy}>
          {copied === 'Copied' && (
            <svg className="pop" aria-hidden="true" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="#0a7a3d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8.5l3.5 3.5L13 4.5" />
            </svg>
          )}
          {copied || 'Copy'}
        </button>
      </div>
    </>
  );
}
