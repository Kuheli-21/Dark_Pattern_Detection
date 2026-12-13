import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ShieldAlert, ShieldCheck, Loader2, ArrowRight, RotateCcw } from 'lucide-react';
import { scanSnippets } from '../api/dashboard.api';
import { inferCategoryFromText } from '../api/client';

const SAMPLE_SNIPPETS = [
  {
    label: 'Scarcity',
    text: 'Hurry! Only 2 rooms left at this price — 19 people looking right now!'
  },
  {
    label: 'Confirmshaming',
    text: 'No thanks, I prefer paying full price and missing out on savings.'
  },
  {
    label: 'Hidden Cost',
    text: 'Mandatory $14.99 convenience & processing fee added at checkout step 4.'
  },
  {
    label: 'Clean UI',
    text: 'Free standard shipping on orders over $35. Cancel or modify anytime in settings.'
  }
];

const CATEGORY_TIPS = {
  Confirmshaming: 'Uses guilt or ridicule on the decline option to steer your choice.',
  'Fake Scarcity': 'Creates artificial urgency around limited stock to rush your decision.',
  Urgency: 'Imposes time pressure (countdowns/deadlines) to skip price comparison.',
  'Hidden Costs': 'Surprises users with extra fees late in checkout after commitment.',
  'Fake Social Proof': 'Shows unverified activity counts to manufacture FOMO.',
  Preselection: 'Pre-ticks paid add-ons or subscriptions hoping you miss them.',
  'Subscription Trap': 'Auto-renews free trials into paid plans with friction to cancel.',
  Obstruction: 'Makes opting out or canceling deliberately harder than signing up.',
  'Sneak into Basket': 'Adds extra items or warranties to your cart without explicit consent.',
  'Bait and Switch': 'Advertises one outcome while delivering a different charged action.',
  Nagging: 'Repeatedly interrupts the user flow to force an unwanted opt-in.',
  'Forced Action': 'Requires unrelated personal data or steps before completing a simple task.'
};

export const LiveScannerWidget = ({ compact = false, initialText = '' }) => {
  const [text, setText] = useState(initialText || SAMPLE_SNIPPETS[0].text);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialText) {
      setText(initialText);
    }
  }, [initialText]);

  const handleAnalyze = async (inputOverride) => {
    const targetText = typeof inputOverride === 'string' ? inputOverride : text;
    if (!targetText.trim()) {
      setError('Enter any button label, popup, or checkout text to check.');
      return;
    }
    setError('');
    setScanning(true);

    try {
      const res = await scanSnippets({ textSnippets: [targetText.trim()] });
      const first = res?.results?.[0];
      if (first) {
        const category = first.isDarkPattern
          ? first.patternType && first.patternType !== 'dark-pattern'
            ? first.patternType
            : inferCategoryFromText(first.snippet || targetText)
          : null;
        setResult({
          isDarkPattern: Boolean(first.isDarkPattern),
          confidence: Number(first.confidence ?? 0),
          category,
          snippet: first.snippet || targetText.trim()
        });
      }
    } catch (err) {
      setResult(null);
      setError(
        err.friendlyMessage ||
          err.response?.data?.error?.message ||
          'Could not connect right now. Make sure the PatternGuard service is running.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handlePresetClick = (sampleText) => {
    setText(sampleText);
    handleAnalyze(sampleText);
  };

  const confidencePct = result ? Math.round(result.confidence * 100) : 0;

  return (
    <div
      className="pg-card"
      style={{
        padding: compact ? '1.25rem' : '1.45rem',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden'
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          marginBottom: '1rem',
          flexWrap: 'wrap'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--accent-primary-soft)',
              border: '1px solid var(--status-warning-border)',
              display: 'grid',
              placeItems: 'center',
              color: 'var(--accent-primary)'
            }}
          >
            <Sparkles size={16} />
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)' }}>
              Live Text Checker
            </div>
            <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              Instant Check • Skips Normal Prices
            </div>
          </div>
        </div>

        <span className="pg-badge pg-badge-accent">LIVE CHECK</span>
      </div>

      {/* Preset Chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.8rem' }}>
        {SAMPLE_SNIPPETS.map((sample) => (
          <button
            key={sample.label}
            type="button"
            onClick={() => handlePresetClick(sample.text)}
            className="pg-btn pg-btn-secondary"
            style={{
              padding: '0.28rem 0.65rem',
              fontSize: '0.74rem',
              borderRadius: '7px'
            }}
          >
            {sample.label}
          </button>
        ))}
      </div>

      {/* Input Textarea */}
      <textarea
        rows={3}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Paste a cookie banner, checkout button label, or countdown prompt..."
        className="pg-input"
        style={{ resize: 'vertical', lineHeight: 1.5, marginBottom: '0.85rem' }}
      />

      {/* Action Row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
        <button
          type="button"
          onClick={() => {
            setText('');
            setResult(null);
            setError('');
          }}
          className="pg-btn pg-btn-ghost"
          style={{ padding: '0.45rem 0.7rem', fontSize: '0.8rem' }}
        >
          <RotateCcw size={14} /> Clear
        </button>

        <button
          type="button"
          onClick={() => handleAnalyze()}
          disabled={scanning}
          className="pg-btn pg-btn-ink"
          style={{ padding: '0.58rem 1.15rem', fontSize: '0.85rem' }}
        >
          {scanning ? <Loader2 size={16} className="pg-spin" /> : <Sparkles size={15} />}
          {scanning ? 'Checking...' : 'Check Text'}
          {!scanning && <ArrowRight size={15} />}
        </button>
      </div>

      {error && (
        <div
          style={{
            marginTop: '0.85rem',
            padding: '0.68rem 0.85rem',
            borderRadius: '8px',
            background: 'var(--status-danger-bg)',
            border: '1px solid var(--status-danger-border)',
            color: 'var(--status-danger)',
            fontSize: '0.81rem'
          }}
        >
          {error}
        </div>
      )}

      {/* Verdict Card */}
      <AnimatePresence mode="wait">
        {result && !scanning && (
          <motion.div
            key={result.snippet + String(result.confidence)}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            style={{
              marginTop: '1rem',
              padding: '0.95rem 1rem',
              borderRadius: '10px',
              background: result.isDarkPattern ? 'var(--status-danger-bg)' : 'var(--status-success-bg)',
              border: `1px solid ${result.isDarkPattern ? 'var(--status-danger-border)' : 'var(--status-success-border)'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {result.isDarkPattern ? (
                  <ShieldAlert size={18} style={{ color: 'var(--status-danger)' }} />
                ) : (
                  <ShieldCheck size={18} style={{ color: 'var(--status-success)' }} />
                )}
                <span style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--text-primary)' }}>
                  {result.isDarkPattern ? `Misleading Trick: ${result.category}` : 'Fair & Transparent Text'}
                </span>
              </div>

              <span className={`pg-badge ${result.isDarkPattern ? 'pg-badge-danger' : 'pg-badge-success'}`}>
                {confidencePct}% CONFIDENCE
              </span>
            </div>

            {/* Monospace Confidence Bar */}
            <div
              style={{
                height: '6px',
                borderRadius: '999px',
                background: 'rgba(17, 19, 24, 0.1)',
                overflow: 'hidden',
                margin: '0.65rem 0'
              }}
            >
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(4, confidencePct)}%` }}
                transition={{ duration: 0.35 }}
                style={{
                  height: '100%',
                  background: result.isDarkPattern ? 'var(--status-danger)' : 'var(--status-success)'
                }}
              />
            </div>

            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {result.isDarkPattern
                ? CATEGORY_TIPS[result.category] || 'This wording appears designed to steer or pressure your choice.'
                : 'No pressure tactics, hidden fees, or guilt-tripping language were found.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
