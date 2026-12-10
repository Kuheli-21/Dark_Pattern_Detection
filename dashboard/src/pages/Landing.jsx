import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  ArrowRight,
  Chrome,
  Sparkles,
  Eye,
  Gauge,
  Lock,
  ChevronDown,
  CheckCircle2,
  Layers,
  Zap,
} from 'lucide-react';
import { ThemeToggle } from '../components/ThemeToggle';
import { LiveScannerWidget } from '../components/LiveScannerWidget';

const TAXONOMY = [
  {
    name: 'Fake Scarcity',
    group: 'Urgency & Scarcity',
    color: 'var(--cat-1)',
    example: 'Only 2 items left in stock — order soon!',
    desc: 'Creates false impressions of limited availability to rush buying decisions.',
  },
  {
    name: 'Urgency',
    group: 'Urgency & Scarcity',
    color: 'var(--cat-2)',
    example: 'Flash Deal expires in 05:00 minutes!',
    desc: 'Imposes artificial deadlines to trigger panic and bypass comparison shopping.',
  },
  {
    name: 'Confirmshaming',
    group: 'Social & Guilt',
    color: 'var(--cat-3)',
    example: 'No thanks, I prefer paying full price.',
    desc: 'Uses guilt-tripping language on opt-out buttons to manipulate your consent.',
  },
  {
    name: 'Sneak into Basket',
    group: 'Pricing Tricks',
    color: 'var(--cat-4)',
    example: 'VIP protection club automatically added to cart.',
    desc: 'Quietly slips extra items or insurance into checkout without explicit approval.',
  },
  {
    name: 'Hidden Costs',
    group: 'Pricing Tricks',
    color: 'var(--cat-5)',
    example: '$14.99 processing fee added at final step.',
    desc: 'Hides mandatory service or handling charges until the last checkout screen.',
  },
  {
    name: 'Forced Continuity',
    group: 'Pricing Tricks',
    color: 'var(--cat-6)',
    example: 'Free trial auto-renews at $49/month.',
    desc: 'Silently converts trials into recurring charges without clear reminders.',
  },
  {
    name: 'Obstruction',
    group: 'Obstruction',
    color: 'var(--cat-7)',
    example: 'Call our hotline weekdays 9–5 to cancel.',
    desc: 'Makes signing up effortless while creating hurdles to cancel or opt out.',
  },
  {
    name: 'Misdirection',
    group: 'Obstruction',
    color: 'var(--cat-8)',
    example: 'Giant bright "Accept All" vs tiny grey "Reject".',
    desc: 'Uses visual weight and framing to steer users toward choices favoring the site.',
  },
  {
    name: 'Fake Social Proof',
    group: 'Social & Guilt',
    color: 'var(--cat-9)',
    example: '412 shoppers are viewing this item right now.',
    desc: 'Inflates or fabricates crowd activity to manufacture FOMO and social pressure.',
  },
  {
    name: 'Preselection',
    group: 'Obstruction',
    color: 'var(--cat-10)',
    example: 'Weekly newsletter & partner offers pre-checked.',
    desc: 'Defaults checkboxes to opt-in for paid add-ons or marketing communications.',
  },
];

const GROUPS = ['All', 'Urgency & Scarcity', 'Pricing Tricks', 'Social & Guilt', 'Obstruction'];

const FAQS = [
  {
    q: 'What counts as a dark pattern?',
    a: 'Dark patterns are deceptive UI/UX tricks designed to nudge or pressure users into unintended choices—like hidden checkout fees, fake countdown timers, guilt-inducing decline buttons, or hard-to-cancel subscriptions.',
  },
  {
    q: 'How does the AI model detect them?',
    a: 'PatternGuard uses a fine-tuned DistilBERT transformer trained on labeled e-commerce dark pattern datasets. Every scanned text snippet receives a confidence score and category classification.',
  },
  {
    q: 'Does the Chrome extension slow down browsing?',
    a: 'Not at all. The extension uses a debounced MutationObserver that waits for page updates to settle, batches visible text snippets asynchronously, and isolates warning badges in a lightweight Shadow DOM.',
  },
  {
    q: 'Is my browsing history private?',
    a: 'Yes. Only short visible text snippets from active tabs are inspected for manipulation cues. Benign text is discarded immediately, and you retain full control over your analytics console.',
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const [activeGroup, setActiveGroup] = useState('All');
  const [openFaq, setOpenFaq] = useState(0);

  const visibleCategories =
    activeGroup === 'All' ? TAXONOMY : TAXONOMY.filter((c) => c.group === activeGroup);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Clean Top Navigation */}
      <header
        className="pg-glass"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          borderLeft: 'none',
          borderRight: 'none',
          borderTop: 'none',
        }}
      >
        <div
          style={{
            maxWidth: '1240px',
            margin: '0 auto',
            padding: '0.85rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
            <div
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '10px',
                background: 'var(--accent-gradient)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#ffffff',
                boxShadow: 'var(--shadow-sm)',
              }}
            >
              <Shield size={19} />
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.08rem', fontFamily: 'var(--font-heading)' }}>
              Pattern<span className="gradient-text">Guard</span>
            </span>
          </a>

          <nav className="desktop-only" style={{ alignItems: 'center', gap: '1.75rem' }}>
            <a href="#features" style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              Features
            </a>
            <a href="#taxonomy" style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              10 Categories
            </a>
            <a href="#faq" style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-secondary)' }}>
              FAQ
            </a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <ThemeToggle compact />
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="pg-btn pg-btn-secondary desktop-only"
              style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => navigate('/overview')}
              className="pg-btn pg-btn-primary"
              style={{ padding: '0.5rem 1.05rem', fontSize: '0.85rem' }}
            >
              Open Console <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section — Instant Load + Interactive Live Scanner */}
      <section
        id="top"
        style={{
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: '4rem 1.5rem 3.5rem',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
            gap: '3rem',
            alignItems: 'center',
          }}
        >
          {/* Hero Left */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="pg-badge pg-badge-accent" style={{ marginBottom: '1.25rem' }}>
              <Sparkles size={13} /> DistilBERT NLP + Chrome Extension
            </div>

            <h1
              style={{
                fontSize: 'clamp(2.2rem, 4.2vw, 3.45rem)',
                fontWeight: 800,
                lineHeight: 1.08,
                marginBottom: '1.25rem',
              }}
            >
              Spot manipulative UI <span className="gradient-text">before it tricks you.</span>
            </h1>

            <p
              style={{
                fontSize: '1.05rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.65,
                marginBottom: '2rem',
                maxWidth: '540px',
              }}
            >
              PatternGuard scans web pages in real time to flag fake urgency, confirmshaming, hidden
              checkout fees, and pre-checked traps—right where you shop and browse.
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem', marginBottom: '2rem' }}>
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="pg-btn pg-btn-primary"
                style={{ padding: '0.82rem 1.5rem', fontSize: '0.95rem' }}
              >
                Launch Threat Console <ArrowRight size={17} />
              </button>
              <a
                href="#taxonomy"
                className="pg-btn pg-btn-secondary"
                style={{ padding: '0.82rem 1.4rem', fontSize: '0.95rem' }}
              >
                <Chrome size={17} /> Explore 10 Patterns
              </a>
            </div>

            {/* Trust Micro-Stats */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} color="var(--status-success)" /> Zero scroll lag
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} color="var(--status-success)" /> Confidence-scored AI
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                <CheckCircle2 size={15} color="var(--status-success)" /> Open & auditable
              </span>
            </div>
          </motion.div>

          {/* Hero Right: Interactive Live Tester */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <LiveScannerWidget />
          </motion.div>
        </div>
      </section>

      {/* Bento Features Section */}
      <section
        id="features"
        style={{
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: '2.5rem 1.5rem 3.5rem',
        }}
      >
        <div style={{ marginBottom: '2rem', maxWidth: '620px' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-primary)' }}>
            Built for Clarity
          </span>
          <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: 800, marginTop: '0.35rem' }}>
            Effortless protection from page load to checkout
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {[
            {
              icon: Zap,
              title: 'Real-Time DOM Scanning',
              desc: 'Watches dynamic single-page apps with an 800ms debounced observer so alerts appear naturally without slowing your browser.',
              accent: '#4f46e5',
            },
            {
              icon: Gauge,
              title: 'Confidence Transparency',
              desc: 'Every flagged element displays an exact DistilBERT probability score so you can verify why it was flagged in one glance.',
              accent: '#0891b2',
            },
            {
              icon: Eye,
              title: 'Shadow-DOM Highlights',
              desc: 'Alert badges mount inside isolated Shadow DOM roots directly next to deceptive buttons—never broken by host CSS.',
              accent: '#e11d48',
            },
            {
              icon: Lock,
              title: 'Privacy-First Architecture',
              desc: 'Benign text is discarded immediately. Only suspicious patterns and aggregate risk metrics are logged for your dashboard.',
              accent: '#059669',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="pg-card pg-card-interactive"
                style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '11px',
                    background: `${feat.accent}18`,
                    color: feat.accent,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={20} />
                </div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 700 }}>{feat.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>{feat.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filterable 10-Category Taxonomy Grid (Zero Scroll-Jacking) */}
      <section
        id="taxonomy"
        style={{
          maxWidth: '1240px',
          width: '100%',
          margin: '0 auto',
          padding: '2.5rem 1.5rem 3.5rem',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem',
            marginBottom: '1.75rem',
          }}
        >
          <div>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--accent-primary)' }}>
              Detection Taxonomy
            </span>
            <h2 style={{ fontSize: 'clamp(1.65rem, 3vw, 2.25rem)', fontWeight: 800, marginTop: '0.35rem' }}>
              10 deceptive patterns we catch
            </h2>
          </div>

          {/* Filter Pills */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.4rem',
              padding: '0.3rem',
              borderRadius: '12px',
              background: 'var(--bg-surface-muted)',
              border: '1px solid var(--border-subtle)',
            }}
          >
            {GROUPS.map((group) => {
              const active = activeGroup === group;
              return (
                <button
                  key={group}
                  type="button"
                  onClick={() => setActiveGroup(group)}
                  style={{
                    position: 'relative',
                    padding: '0.42rem 0.85rem',
                    borderRadius: '9px',
                    border: 'none',
                    background: 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontWeight: active ? 600 : 500,
                    fontSize: '0.82rem',
                    cursor: 'pointer',
                  }}
                >
                  {active && (
                    <motion.div
                      layoutId="taxonomy-filter-pill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        borderRadius: '9px',
                        background: 'var(--bg-surface)',
                        boxShadow: 'var(--shadow-xs)',
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span style={{ position: 'relative', zIndex: 1 }}>{group}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '1rem',
          }}
        >
          <AnimatePresence mode="popLayout">
            {visibleCategories.map((cat) => (
              <motion.div
                layout
                key={cat.name}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="pg-card pg-card-interactive"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '1rem',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        fontSize: '0.73rem',
                        fontWeight: 700,
                        color: cat.color,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                      }}
                    >
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: cat.color }} />
                      {cat.group}
                    </span>
                  </div>
                  <h3 style={{ fontSize: '1.08rem', fontWeight: 700, marginBottom: '0.45rem' }}>{cat.name}</h3>
                  <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{cat.desc}</p>
                </div>

                <div
                  style={{
                    padding: '0.7rem 0.85rem',
                    borderRadius: '10px',
                    background: 'var(--bg-surface-muted)',
                    borderLeft: `3px solid ${cat.color}`,
                    fontSize: '0.82rem',
                    color: 'var(--text-primary)',
                    fontStyle: 'italic',
                  }}
                >
                  "{cat.example}"
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Clean FAQ Accordion */}
      <section
        id="faq"
        style={{
          maxWidth: '840px',
          width: '100%',
          margin: '0 auto',
          padding: '2.5rem 1.5rem 4rem',
        }}
      >
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.15rem)', fontWeight: 800 }}>Frequently Asked Questions</h2>
          <p style={{ color: 'var(--text-secondary)', marginTop: '0.4rem', fontSize: '0.95rem' }}>
            Everything you need to know about how PatternGuard works
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="pg-card" style={{ overflow: 'hidden' }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  style={{
                    width: '100%',
                    padding: '1.1rem 1.35rem',
                    background: 'transparent',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '1rem',
                    textAlign: 'left',
                    cursor: 'pointer',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-heading)',
                    fontWeight: 700,
                    fontSize: '0.98rem',
                  }}
                >
                  <span>{faq.q}</span>
                  <motion.span
                    animate={{ rotate: isOpen ? 180 : 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ display: 'inline-flex', color: 'var(--text-muted)', flexShrink: 0 }}
                  >
                    <ChevronDown size={18} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      style={{ overflow: 'hidden' }}
                    >
                      <div style={{ padding: '0 1.35rem 1.15rem', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section style={{ maxWidth: '1240px', width: '100%', margin: '0 auto 3.5rem', padding: '0 1.5rem' }}>
        <div
          className="pg-card"
          style={{
            padding: '2.5rem 2rem',
            background: 'var(--accent-gradient)',
            color: '#ffffff',
            border: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.5rem',
            boxShadow: 'var(--shadow-lg)',
          }}
        >
          <div style={{ maxWidth: '580px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', fontWeight: 700, opacity: 0.9, marginBottom: '0.5rem' }}>
              <Layers size={15} /> READY TO INSPECT YOUR WEB TRAFFIC?
            </div>
            <h2 style={{ fontSize: 'clamp(1.5rem, 2.8vw, 2rem)', fontWeight: 800, color: '#ffffff', marginBottom: '0.45rem' }}>
              Open the UX Trust Analytics Console
            </h2>
            <p style={{ fontSize: '0.95rem', opacity: 0.92, lineHeight: 1.5 }}>
              View domain risk leaderboards, explore historical flagged copy, and monitor live scans in one clean workspace.
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="pg-btn"
            style={{
              background: '#ffffff',
              color: '#312e81',
              padding: '0.85rem 1.5rem',
              fontSize: '0.95rem',
              fontWeight: 700,
              boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
            }}
          >
            Go to Dashboard <ArrowRight size={17} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer
        style={{
          marginTop: 'auto',
          borderTop: '1px solid var(--border-subtle)',
          padding: '1.5rem',
          textAlign: 'center',
          fontSize: '0.84rem',
          color: 'var(--text-muted)',
        }}
      >
        PatternGuard • AI-Powered Dark Pattern Detection & Ethical UX Analytics
      </footer>
    </div>
  );
}
