import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  ArrowRight,
  Cpu,
  Eye,
  Database,
  SlidersHorizontal,
  ChevronDown,
  Sparkles,
  Layers,
  CheckCircle2,
  Download,
  X,
  Copy,
  Check
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../components/ThemeToggle';
import { CheckoutSimulator } from '../components/CheckoutSimulator';
import { LiveScannerWidget } from '../components/LiveScannerWidget';

const PATTERN_GUIDE = [
  {
    name: 'Fake Scarcity',
    severity: 'High Risk',
    sample: 'Hurry! Only 1 room left at this price — 19 people looking right now!',
    impact: 'Shows fake low-stock messages so you feel rushed to buy before comparing prices.',
    mitigation: 'Check whether inventory counts persist or reset on page refresh.'
  },
  {
    name: 'Confirmshaming',
    severity: 'Medium Risk',
    sample: 'No thanks, I prefer paying full price and missing out on savings.',
    impact: 'Uses guilt or awkward wording on the decline button to push you into saying yes.',
    mitigation: 'Decline buttons should always be phrased neutrally without judgment.'
  },
  {
    name: 'Hidden Costs',
    severity: 'High Risk',
    sample: 'Mandatory $14.99 convenience & platform handling fee applied at final step.',
    impact: 'Hides extra fees until the very last checkout step after you have entered your details.',
    mitigation: 'Compare initial product card price against the final payment summary.'
  },
  {
    name: 'Preselection',
    severity: 'Medium Risk',
    sample: 'Include Priority Damage Shield (+$18.99/mo auto-renewing warranty)',
    impact: 'Ticks paid extras for you automatically hoping you will not notice before paying.',
    mitigation: 'Inspect every checkbox and toggle state before submitting any form.'
  },
  {
    name: 'Urgency',
    severity: 'Medium Risk',
    sample: 'Flash Deal expires in 02:14 — claim your discount before timer hits zero!',
    impact: 'Forces rushed checkout decisions through arbitrary or looping timers.',
    mitigation: 'Wait out short timers or open in a private window to spot resets.'
  },
  {
    name: 'Subscription Trap',
    severity: 'High Risk',
    sample: 'Start $1 trial — automatically converts to $49/mo unless canceled via phone.',
    impact: 'Makes signing up single-click while burying cancellation behind support friction.',
    mitigation: 'Verify cancellation path exists online before entering billing details.'
  },
  {
    name: 'Sneak into Basket',
    severity: 'High Risk',
    sample: 'Added Gift Wrap & Express Protection Bundle ($12.00) to your order.',
    impact: 'Injects unrequested items directly into the shopping cart silently.',
    mitigation: 'Audit itemized cart line-items before proceeding to final checkout.'
  },
  {
    name: 'Obstruction',
    severity: 'Medium Risk',
    sample: 'Manage cookie preferences across 140 vendor toggles individually.',
    impact: 'Gives one big "Accept All" button while hiding or complicating the way to say no.',
    mitigation: 'Look for Reject All controls or reject tracking categories once.'
  }
];

const ARCHITECTURE_PILLARS = [
  {
    icon: Cpu,
    title: 'Smart Language Detection',
    desc: 'Reads buttons, popups, and checkout banners in context to spot wording designed to pressure or trick you.'
  },
  {
    icon: SlidersHorizontal,
    title: 'Skips Normal Prices & Counts',
    desc: 'Ignores everyday prices, product ratings, and genuine details so normal shopping stays completely distraction-free.'
  },
  {
    icon: Eye,
    title: 'Clear On-Page Warnings',
    desc: 'Places clean alerts directly beside suspicious wording without covering or breaking the page you are reading.'
  },
  {
    icon: Database,
    title: 'Saved Safety History',
    desc: 'Automatically saves website safety scores and flagged alerts so you can review or export them anytime.'
  }
];

const FAQS = [
  {
    q: 'How does PatternGuard avoid flagging normal prices or product labels?',
    a: 'PatternGuard automatically skips everyday store info like prices, delivery dates, and review counts, and only raises an alert when it is confident the wording is trying to rush or mislead you.'
  },
  {
    q: 'Are the dashboard stats and website safety scores live?',
    a: 'Yes. Every chart, safety score, and alert log is updated live from your actual browser scans and saved history.'
  },
  {
    q: 'How do the Chrome Extension and Web Dashboard work together?',
    a: 'As you browse, the extension checks visible wording on the page, warns you right away if something looks sneaky, and syncs the results to your dashboard.'
  }
];

export function Landing() {
  const { user } = useAuth();
  const [heroTool, setHeroTool] = useState('simulator');
  const [selectedPattern, setSelectedPattern] = useState(PATTERN_GUIDE[0]);
  const [customTestText, setCustomTestText] = useState('');
  const [openFaq, setOpenFaq] = useState(0);
  const [installOpen, setInstallOpen] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState('');

  const handleCopyExtUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      setTimeout(() => setCopiedUrl(''), 1500);
    } catch {
      // Clipboard unsupported
    }
  };

  const handleSendToClassifier = (sampleText) => {
    setCustomTestText(sampleText);
    setHeroTool('classifier');
    document.getElementById('interactive-studio')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div style={{ minHeight: '100vh', color: 'var(--text-primary)', position: 'relative', zIndex: 1 }}>
      {/* Top Navbar */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 30,
          background: 'var(--bg-glass)',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border-subtle)'
        }}
      >
        <div
          style={{
            maxWidth: '1280px',
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem'
          }}
        >
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.68rem', textDecoration: 'none' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--accent-ink)',
                border: '1px solid var(--border-strong)',
                display: 'grid',
                placeItems: 'center',
                color: '#f59e0b'
              }}
            >
              <ShieldAlert size={19} strokeWidth={2.2} />
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
                PatternGuard
              </div>
              <div className="mono" style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                SAFE BROWSING
              </div>
            </div>
          </Link>

          <nav className="desktop-only" style={{ alignItems: 'center', gap: '1.5rem' }}>
            <a href="#interactive-studio" style={{ textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Checkout Demo
            </a>
            <a href="#taxonomy" style={{ textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Trick Guide
            </a>
            <a href="#faq" style={{ textDecoration: 'none', fontSize: '0.88rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              How It Works
            </a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <ThemeToggle />
            <button
              type="button"
              onClick={() => setInstallOpen(true)}
              className="pg-btn pg-btn-secondary desktop-only"
              style={{ padding: '0.5rem 0.9rem', fontSize: '0.83rem' }}
            >
              <Download size={14} /> Get Extension
            </button>
            {user ? (
              <Link to="/overview" className="pg-btn pg-btn-ink" style={{ textDecoration: 'none', padding: '0.52rem 1rem', fontSize: '0.84rem' }}>
                Open Console <ArrowRight size={15} />
              </Link>
            ) : (
              <Link to="/login" className="pg-btn pg-btn-ink" style={{ textDecoration: 'none', padding: '0.52rem 1rem', fontSize: '0.84rem' }}>
                Sign In <ArrowRight size={15} />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '3.25rem 1.5rem 2.75rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '2.5rem',
            alignItems: 'center'
          }}
        >
          {/* Left Narrative */}
          <div>
            <div
              className="mono"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.45rem',
                padding: '0.3rem 0.72rem',
                borderRadius: '999px',
                background: 'var(--accent-primary-soft)',
                border: '1px solid var(--status-warning-border)',
                color: 'var(--accent-primary)',
                fontSize: '0.73rem',
                fontWeight: 700,
                marginBottom: '1.15rem'
              }}
            >
              <Sparkles size={13} /> SMART SHOPPING &amp; BROWSING PROTECTION
            </div>

            <h1
              style={{
                fontFamily: 'var(--font-heading)',
                fontSize: 'clamp(2.15rem, 4vw, 3.25rem)',
                fontWeight: 700,
                lineHeight: 1.07,
                letterSpacing: '-0.03em',
                margin: '0 0 1.1rem',
                color: 'var(--text-primary)'
              }}
            >
              Spot sneaky website tricks before you click.
            </h1>

            <p
              style={{
                fontSize: '1.03rem',
                lineHeight: 1.65,
                color: 'var(--text-secondary)',
                margin: '0 0 1.65rem',
                maxWidth: '540px'
              }}
            >
              PatternGuard quietly scans pages as you shop and warns you about fake countdowns, surprise checkout fees, guilt-trip popups, and pre-checked add-ons in real time.
            </p>

            {/* Primary CTA Buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '2rem' }}>
              <Link
                to={user ? '/overview' : '/login'}
                className="pg-btn pg-btn-primary"
                style={{ textDecoration: 'none', padding: '0.72rem 1.35rem', fontSize: '0.92rem' }}
              >
                {user ? 'Open Dashboard' : 'Get Started Free'} <ArrowRight size={16} />
              </Link>
              <button
                type="button"
                onClick={() => setInstallOpen(true)}
                className="pg-btn pg-btn-ink"
                style={{ padding: '0.72rem 1.25rem', fontSize: '0.92rem' }}
              >
                <Download size={16} style={{ color: '#f59e0b' }} /> Get Browser Extension
              </button>
              <a
                href="#taxonomy"
                className="pg-btn pg-btn-secondary"
                style={{ textDecoration: 'none', padding: '0.72rem 1.25rem', fontSize: '0.92rem' }}
              >
                Explore Common Tricks
              </a>
            </div>

            {/* Compact Summary Strip */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                gap: '0.75rem',
                maxWidth: '520px'
              }}
            >
              {[
                { label: 'Alert Accuracy', val: 'High Precision' },
                { label: 'Trick Categories', val: '12 Types' },
                { label: 'Scan History', val: 'Saved Live' }
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="pg-card"
                  style={{ padding: '0.75rem 0.9rem', background: 'var(--bg-surface-subtle)' }}
                >
                  <div className="mono" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                    {stat.val}
                  </div>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', marginTop: '2px' }}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Interactive Studio Switcher */}
          <div id="interactive-studio">
            <div
              style={{
                display: 'inline-flex',
                gap: '0.35rem',
                padding: '0.28rem',
                borderRadius: '10px',
                background: 'var(--bg-surface-muted)',
                border: '1px solid var(--border-subtle)',
                marginBottom: '0.8rem'
              }}
            >
              <button
                type="button"
                onClick={() => setHeroTool('simulator')}
                className="pg-btn"
                style={{
                  padding: '0.42rem 0.85rem',
                  fontSize: '0.8rem',
                  borderRadius: '7px',
                  background: heroTool === 'simulator' ? 'var(--bg-surface)' : 'transparent',
                  color: heroTool === 'simulator' ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: heroTool === 'simulator' ? 'var(--shadow-xs)' : 'none'
                }}
              >
                <Layers size={14} style={{ color: 'var(--accent-primary)' }} /> Checkout Demo
              </button>
              <button
                type="button"
                onClick={() => setHeroTool('classifier')}
                className="pg-btn"
                style={{
                  padding: '0.42rem 0.85rem',
                  fontSize: '0.8rem',
                  borderRadius: '7px',
                  background: heroTool === 'classifier' ? 'var(--bg-surface)' : 'transparent',
                  color: heroTool === 'classifier' ? 'var(--text-primary)' : 'var(--text-muted)',
                  boxShadow: heroTool === 'classifier' ? 'var(--shadow-xs)' : 'none'
                }}
              >
                <Sparkles size={14} style={{ color: 'var(--accent-primary)' }} /> Live Text Checker
              </button>
            </div>

            {heroTool === 'simulator' ? (
              <CheckoutSimulator />
            ) : (
              <LiveScannerWidget initialText={customTestText} />
            )}
          </div>
        </div>
      </section>

      {/* 4 Architectural Pillars */}
      <section style={{ maxWidth: '1280px', margin: '0 auto', padding: '1.5rem 1.5rem 3rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(245px, 1fr))',
            gap: '1rem'
          }}
        >
          {ARCHITECTURE_PILLARS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="pg-card pg-card-interactive" style={{ padding: '1.25rem' }}>
                <div
                  style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: '9px',
                    background: 'var(--accent-primary-soft)',
                    border: '1px solid var(--status-warning-border)',
                    display: 'grid',
                    placeItems: 'center',
                    color: 'var(--accent-primary)',
                    marginBottom: '0.85rem'
                  }}
                >
                  <Icon size={18} />
                </div>
                <h3 style={{ fontFamily: 'var(--font-heading)', margin: '0 0 0.4rem', fontSize: '0.98rem', fontWeight: 700 }}>
                  {item.title}
                </h3>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Pattern Field Guide */}
      <section id="taxonomy" style={{ maxWidth: '1280px', margin: '0 auto', padding: '2rem 1.5rem 3.5rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="mono" style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--accent-primary)', letterSpacing: '0.08em' }}>
            COMMON TRICKS GUIDE
          </span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700, margin: '0.3rem 0 0.45rem' }}>
            See how misleading tricks work
          </h2>
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.93rem', maxWidth: '620px' }}>
            Pick any trick on the left to see an example of how sites use it—and test it right away in our live text checker.
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1.25rem',
            alignItems: 'stretch'
          }}
        >
          {/* Left Selector Grid */}
          <div className="pg-card" style={{ padding: '0.75rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))', gap: '0.45rem' }}>
            {PATTERN_GUIDE.map((pat) => {
              const active = selectedPattern.name === pat.name;
              return (
                <button
                  key={pat.name}
                  type="button"
                  onClick={() => setSelectedPattern(pat)}
                  style={{
                    textAlign: 'left',
                    padding: '0.72rem 0.85rem',
                    borderRadius: '9px',
                    border: '1px solid',
                    borderColor: active ? 'var(--border-focus)' : 'var(--border-subtle)',
                    background: active ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                    cursor: 'pointer',
                    transition: 'all 0.14s ease'
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>
                    {pat.name}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: '0.68rem',
                      marginTop: '3px',
                      color: pat.severity === 'High Risk' ? 'var(--status-danger)' : 'var(--status-warning)'
                    }}
                  >
                    {pat.severity}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Live Breakdown Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedPattern.name}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="pg-card"
              style={{ padding: '1.45rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.1rem' }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', marginBottom: '0.9rem' }}>
                  <h3 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1.25rem', fontWeight: 700 }}>
                    {selectedPattern.name}
                  </h3>
                  <span className={`pg-badge ${selectedPattern.severity === 'High Risk' ? 'pg-badge-danger' : 'pg-badge-warning'}`}>
                    {selectedPattern.severity}
                  </span>
                </div>

                <div
                  style={{
                    padding: '0.9rem 1rem',
                    borderRadius: '9px',
                    borderLeft: '4px solid var(--accent-primary)',
                    background: 'var(--bg-surface-muted)',
                    marginBottom: '1rem'
                  }}
                >
                  <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>
                    EXAMPLE ON A WEBSITE
                  </div>
                  <div style={{ fontSize: '0.93rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                    &ldquo;{selectedPattern.sample}&rdquo;
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                  <div>
                    <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                      Why it misleads users
                    </div>
                    <p style={{ margin: '0.2rem 0 0', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
                      {selectedPattern.impact}
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', marginTop: '0.3rem' }}>
                    <CheckCircle2 size={16} style={{ color: 'var(--status-success)', flexShrink: 0, marginTop: '2px' }} />
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      <strong>What to look out for:</strong> {selectedPattern.mitigation}
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.9rem' }}>
                <button
                  type="button"
                  onClick={() => handleSendToClassifier(selectedPattern.sample)}
                  className="pg-btn pg-btn-ink"
                  style={{ fontSize: '0.82rem', padding: '0.52rem 1rem' }}
                >
                  <Sparkles size={14} style={{ color: '#f59e0b' }} /> Test in Live Checker
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section id="faq" style={{ maxWidth: '880px', margin: '0 auto', padding: '1rem 1.5rem 3.5rem' }}>
        <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.5rem', fontWeight: 700, marginBottom: '1.1rem', textAlign: 'center' }}>
          Frequently Asked Questions
        </h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="pg-card" style={{ overflow: 'hidden' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    padding: '1rem 1.2rem',
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-primary)',
                    fontWeight: 600,
                    fontSize: '0.93rem',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={17}
                    style={{
                      color: 'var(--text-muted)',
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.16s ease',
                      flexShrink: 0
                    }}
                  />
                </button>
                {isOpen && (
                  <div style={{ padding: '0 1.2rem 1rem', fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Obsidian CTA */}
      <footer style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem 3rem' }}>
        <div
          style={{
            borderRadius: '16px',
            background: '#13151b',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            padding: '2.2rem 1.8rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
            color: '#f3f4f6'
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: '0.72rem', color: '#f59e0b', fontWeight: 700, marginBottom: '0.35rem' }}>
              BROWSE WITH CONFIDENCE
            </div>
            <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.45rem', margin: '0 0 0.35rem', color: '#ffffff' }}>
              Keep track of tricky websites every time you shop
            </h3>
            <p style={{ margin: 0, fontSize: '0.88rem', color: '#a1a7b3' }}>
              Sign in to see website safety scores, browse saved warnings, and download your reports.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setInstallOpen(true)}
              className="pg-btn pg-btn-secondary"
              style={{ padding: '0.72rem 1.2rem', fontSize: '0.9rem' }}
            >
              <Download size={15} /> Download Extension
            </button>
            <Link
              to={user ? '/overview' : '/login'}
              className="pg-btn pg-btn-primary"
              style={{ textDecoration: 'none', padding: '0.72rem 1.35rem', fontSize: '0.92rem' }}
            >
              {user ? 'Go to Dashboard' : 'Sign In to Console'} <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </footer>

      {/* Extension Download & Quick Install Modal */}
      <AnimatePresence>
        {installOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInstallOpen(false)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 90,
              background: 'rgba(11, 12, 15, 0.62)',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '1rem'
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              onClick={(e) => e.stopPropagation()}
              className="pg-card"
              style={{
                width: '100%',
                maxWidth: '520px',
                padding: '1.5rem',
                boxShadow: 'var(--shadow-lg)',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.1rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.75rem' }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                    CHROME • BRAVE • EDGE
                  </div>
                  <h3 style={{ fontFamily: 'var(--font-heading)', margin: '0.2rem 0 0', fontSize: '1.25rem', fontWeight: 700 }}>
                    Add PatternGuard to Your Browser
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setInstallOpen(false)}
                  className="pg-btn pg-btn-ghost"
                  style={{ padding: '0.3rem' }}
                  aria-label="Close install dialog"
                >
                  <X size={18} />
                </button>
              </div>

              <a
                href="/patternguard-extension.zip"
                download="patternguard-extension.zip"
                className="pg-btn pg-btn-primary"
                style={{ textDecoration: 'none', width: '100%', padding: '0.78rem', fontSize: '0.94rem', justifyContent: 'center' }}
              >
                <Download size={16} /> Download PatternGuard Extension (.zip)
              </a>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
                {[
                  {
                    step: '1',
                    title: 'Unzip the downloaded file',
                    desc: 'Extract patternguard-extension.zip so you have the extension folder.'
                  },
                  {
                    step: '2',
                    title: 'Open your browser Extensions page',
                    desc: 'Paste the link below into a new tab and turn ON "Developer mode" at the top right.'
                  },
                  {
                    step: '3',
                    title: 'Drag & drop the folder onto that page',
                    desc: 'PatternGuard installs immediately and warns you automatically on shopping sites.'
                  }
                ].map((item) => (
                  <div
                    key={item.step}
                    style={{
                      display: 'flex',
                      gap: '0.75rem',
                      padding: '0.75rem 0.85rem',
                      borderRadius: '10px',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-subtle)'
                    }}
                  >
                    <div
                      className="mono"
                      style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '7px',
                        background: 'var(--accent-ink)',
                        color: '#f59e0b',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: '0.75rem',
                        fontWeight: 700,
                        flexShrink: 0
                      }}
                    >
                      {item.step}
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.86rem', color: 'var(--text-primary)' }}>{item.title}</div>
                      <div style={{ fontSize: '0.79rem', color: 'var(--text-secondary)', marginTop: '2px' }}>{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {['chrome://extensions/', 'brave://extensions/', 'edge://extensions/'].map((extUrl) => (
                  <button
                    key={extUrl}
                    type="button"
                    onClick={() => handleCopyExtUrl(extUrl)}
                    className="pg-btn pg-btn-secondary mono"
                    style={{ padding: '0.35rem 0.65rem', fontSize: '0.72rem', flex: '1 1 auto' }}
                  >
                    {copiedUrl === extUrl ? <Check size={12} style={{ color: 'var(--status-success)' }} /> : <Copy size={12} />}
                    {copiedUrl === extUrl ? 'Copied!' : extUrl}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default Landing;
