import { Brand } from '../components/Brand.jsx';
import './auth.css';

export function Home() {
  return (
    <div className="auth-shell">
      <header className="auth-header home-header">
        <Brand href="#home" />
        <nav aria-label="Public navigation">
          <a
            className="text-button"
            href="https://github.com/Faizan-902/PulseCheck"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </a>
          <a className="secondary-button" href="#signin">
            Sign in
          </a>
        </nav>
      </header>
      <main className="home-hero">
        <div className="home-copy">
          <svg className="home-signal" aria-hidden="true" viewBox="0 0 160 28" width="160" height="28">
            <path className="signal-guide" d="M1 17H159" />
            <path className="signal-trace" pathLength="1" d="M1 17H57L63 13L68 17H73L79 2L85 26L90 11L95 17H159" />
          </svg>
          <h1>Know when your APIs need attention.</h1>
          <p>
            Monitor public endpoints, explore response times, and follow incidents from first failure to
            recovery.
          </p>
          <a className="primary-button" href="#signup">
            Create your account <span className="home-action-arrow" aria-hidden="true">→</span>
          </a>
        </div>
        <img src="/images/pulsecheck-glass.jpg" width="1200" height="800" fetchPriority="high" alt="" />
      </main>
    </div>
  );
}
