import Image from 'next/image';
import { StatesDemo } from '@/components/demo/StatesDemo';
import { Overview } from '@/components/features/Overview';
import { CoverageScene, DeployScene, DraftScene, ReviewScene } from '@/components/features/Scenes';
import { HeroWord } from '@/components/HeroWord';
import { Install } from '@/components/Install';
import { PageEffects } from '@/components/PageEffects';

const REPO = 'https://github.com/demola234/mockmachina';

const STATEMENT =
  "You shouldn't need a finished backend to build a finished screen. Write down what the API will say, commit it, and build against that. The slow days, the empty lists and the declined cards come with it.";

// [label, icon file]; React Native shares React's icon
const APPS: [string, string][] = [
  ['React', 'react'],
  ['Next.js', 'nextjs'],
  ['Flutter', 'flutter'],
  ['React Native', 'react'],
  ['Swift', 'swift'],
  ['Kotlin', 'kotlin'],
  ['Vue', 'vue'],
  ['Angular', 'angular'],
  ['Svelte', 'svelte'],
  ['Nuxt', 'nuxt']
];
const TOOLS: [string, string][] = [
  ['Postman', 'postman'],
  ['curl', 'curl'],
  ['TypeScript', 'typescript'],
  ['Node.js', 'nodejs'],
  ['Python', 'python'],
  ['Go', 'go'],
  ['Dart', 'dart'],
  ['Android', 'android'],
  ['Expo', 'expo'],
  ['Insomnia', 'insomnia']
];

const FAQ: [string, string][] = [
  ['Do I need an account?', 'No. Install the CLI and run it. You only sign in for cloud URLs, shared specs and your organization.'],
  ['What does it cost?', 'Everything on your machine is free, for any team size. You pay for what runs in the cloud.'],
  ['Where does my contract live?', "In your repo, in a .mockmachina folder. It's YAML and JSON you can read, diff and review like any other code."],
  ['We already have an OpenAPI file. Do we start over?', 'No. Import it. Routes, schemas and examples come in as drafts for review.'],
  ['How is this different from a mock server?', 'A mock server answers requests. MockMachina also checks pull requests for breaking changes and verifies the real backend against the same contract.']
];

/** A row of logos that scrolls forever: the set twice, the copy hidden from screen readers. */
function Belt({ items, back }: { items: [string, string][]; back?: boolean }) {
  const set = (copy: boolean) => (
    <ul className="set" {...(copy ? { 'data-dup': '', 'aria-hidden': true } : {})}>
      {items.map(([label, icon]) => (
        <li key={label} className="client">
          <span>
            {/* eslint-disable-next-line @next/next/no-img-element -- 32px SVG icons; nothing for next/image to do */}
            <img src={`/clients/${icon}.svg`} alt="" />
          </span>
          {label}
        </li>
      ))}
    </ul>
  );
  return (
    <div className={back ? 'belt back' : 'belt'}>
      {set(false)}
      {set(true)}
    </div>
  );
}

function Plus() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" stroke="#a0a0a6" strokeWidth="1.5" strokeLinecap="round" style={{ flex: 'none' }}>
      <path d="M8 2v12M2 8h12" />
    </svg>
  );
}

export default function Home() {
  return (
    <div id="page" className="page">
      <PageEffects />
      <header className="top">
        <span id="prog" className="prog" aria-hidden="true" />
        <a href="#top" className="logo-link">
          <Image src="/logo.png" alt="MockMachina" width={188} height={34} priority style={{ display: 'block', maxWidth: '100%', height: 'auto' }} />
        </a>
        <nav>
          <a href="#faq" className="nav-link">
            FAQ
          </a>
          <a href="#install" className="quiet press nav-pill">
            Install
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero">
          <a href="#install" className="quiet press up badge" style={{ animationDelay: '0s' }}>
            <span>Free</span>Runs locally, no account needed
          </a>
          <h1 className="up" style={{ animationDelay: '.07s' }}>
            Stop waiting for the <br className="brk" />
            <HeroWord />
          </h1>
          <p className="up" style={{ animationDelay: '.14s' }}>
            <span>One contract in git.</span> It becomes your mock server, your tests and your pull request check.
          </p>
          <div className="up ctas" style={{ animationDelay: '.21s' }}>
            <a href="#install" className="light press cta-main">
              Get started free
              <svg className="arrow" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 8h10M9 4l4 4-4 4" />
              </svg>
            </a>
            <a href="#states" className="quiet press cta-alt">
              Try a route
            </a>
          </div>
        </section>

        <StatesDemo />

        <section className="statement">
          <p id="lit" className="lit">
            {STATEMENT.split(' ').map((w, i) => (
              <i key={i}>{w + ' '}</i>
            ))}
          </p>
        </section>

        <section className="section" style={{ textAlign: 'center' }}>
          <h2 data-play="" className="h2">
            Works with the client you already have.
          </h2>
          <p className="sub">Plain HTTP, WebSocket, SSE and gRPC. Change one base URL and you&apos;re on the mock.</p>
          <div className="belts">
            <Belt items={APPS} />
            <Belt items={TOOLS} back />
          </div>
        </section>

        <section className="section">
          <div className="features">
            <h2 data-play="" className="h2-big">
              Meet production before production.
            </h2>
            <div style={{ position: 'relative' }}>
              <div className="spine" aria-hidden="true" />
              <Overview />
              <ReviewScene />
              <CoverageScene />
              <DeployScene />
              <DraftScene />
            </div>
            <div className="rule also">
              <p>
                <span>Already have a spec?</span> Import OpenAPI, Swagger, Postman or proto files. When the backend ships, verify it against the same contract.
              </p>
            </div>
            <div className="rule" />
          </div>
        </section>

        <section id="faq" className="section">
          <div className="faq">
            <h2 data-play="" className="h2">
              FAQ
            </h2>
            {FAQ.map(([q, a], i) => (
              <details key={q} open={i === 0}>
                <summary>
                  {q}
                  <Plus />
                </summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="install" className="install">
          <div className="rise install-card">
            <div className="install-text">
              <h2 data-play="" className="h2-big" style={{ margin: 0, textAlign: 'left' }}>
                Build the app before the API exists.
              </h2>
              <p>Free, local, and running in a minute.</p>
              <Install />
            </div>
            <div aria-hidden="true" className="install-art">
              <div>
                <Image src="/pixel-m.png" alt="" width={864} height={732} className="sweep" />
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span>
          <Image src="/mark.png" alt="" width={24} height={20} style={{ display: 'block', height: 'auto' }} />
          The contract is the mock.
        </span>
        <nav aria-label="Footer">
          <a href={REPO + '/tree/main/docs'} target="_blank" rel="noopener">
            <span className="under">Docs</span>
          </a>
          <a href="#">
            <span className="under">Pricing</span>
          </a>
          <a href={REPO} target="_blank" rel="noopener">
            <span className="under">GitHub</span>
          </a>
        </nav>
      </footer>
    </div>
  );
}
