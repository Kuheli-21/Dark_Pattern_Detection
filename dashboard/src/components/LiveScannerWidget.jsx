import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, ShieldAlert, ShieldCheck, Loader2, ArrowRight, RotateCcw } from 'lucide-react';
import { scanSnippets } from '../api/dashboard.api';
import { inferCategoryFromText } from '../api/client';

const SAMPLE_SNIPPETS = [
  {
    label: 'Scarcity',
    text: 'Hurry! Only 2 rooms left at this price — 19 people looking right now!',
  },
  {
    label: 'Confirmshaming',
    text: "No thanks, I prefer paying full price and missing out on savings.",
  },
  {
    label: 'Hidden Cost',
    text: 'Mandatory $14.99 convenience & processing fee added at checkout step 4.',
  },
  {
    label: 'Clean UI',
    text: 'Free standard shipping on orders over $35. Cancel or modify anytime in settings.',
  },
];

const CATEGORY_TIPS = {
  Confirmshaming: 'Uses guilt or ridicule on the decline option to steer your choice.',
  'Fake Scarcity': 'Creates artificial urgency around limited stock to rush your decision.',
  Urgency: 'Imposes time pressure (countdowns/deadlines) to skip price comparison.',
  'Hidden Costs': 'Surprises users with extra fees late in checkout after commitment.',
  'Fake Social Proof': 'Shows unverified activity counts to manufacture FOMO.',
  Preselection: 'Pre-ticks paid add-ons or subscriptions hoping you miss them.',
  'Forced Continuity': 'Auto-renews free trials into paid plans with friction to cancel.',
  Obstruction: 'Makes opting out or canceling deliberately harder than signing up.',
  'Sneak into Basket': 'Adds extra items or warranties to your cart without explicit consent.',
  Misdirection: 'Uses deceptive wording or visual tricks to steer attention away.',
};

export const LiveScannerWidget = ({ compact = false }) => {
  const [text, setText] = useState(SAMPLE_SNIPPETS[0].text);
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const handleAnalyze = async (inputOverride) => {
    const targetText = typeof inputOverride === 'string' ? inputOverride : text;
    if (!targetText.trim()) {
      setError('Enter any UI button label, banner, or checkout text to analyze.');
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
          snippet: first.snippet || targetText.trim(),
        });
      }
    } catch (err) {
      setResult(null);
      setError(
        err.friendlyMessage ||
          err.response?.data?.error?.message ||
          'Backend or AI service is unavailable. Start backend (:5000) and AI service (:8000) to run live classification.'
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
        padding: compact ? '1.25rem' : '1.5rem',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '1rem',
          gap: '0.75rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'var(--accent-primary-soft)',
              color: 'var(--accent-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Sparkles size={16} />
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', fontFamily: 'var(--font-heading)' }}>
              Live AI Pattern Tester
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Test any website copy with our DistilBERT detector
            </div>
          </div>
        </div>
        {result && (
          <button
            type="button"
            onClick={() => {
              setText('');
              setResult(null);
            }}
            className="pg-btn pg-btn-ghost"
            style={{ padding: '0.35rem 0.6rem', fontSize: '0.78rem' }}
          >
            <RotateCcw size={13} /> Clear
          </button>
        )}
      </div>

      {/* Quick Presets */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', marginBottom: '0.85rem' }}>
        {SAMPLE_SNIPPETS.map((sample) => {
          const isSelected = text === sample.text;
          return (
            <button
              key={sample.label}
              type="button"
              onClick={() => handlePresetClick(sample.text)}
              style={{
                padding: '0.3rem 0.7rem',
                borderRadius: '9999px',
                fontSize: '0.76rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: isSelected ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                background: isSelected ? 'var(--accent-primary-soft)' : 'var(--bg-surface-muted)',
                color: isSelected ? 'var(--accent-primary)' : 'var(--text-secondary)',
                transition: 'all 0.15s ease',
              }}
            >
              {sample.label}
            </button>
          );
        })}
      </div>

      {/* Textarea Input */}
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        placeholder="Paste a popup message, checkout notice, or button text..."
        className="pg-input"
        style={{
          resize: 'vertical',
          minHeight: '84px',
          fontFamily: 'var(--font-body)',
          lineHeight: 1.5,
          marginBottom: '0.85rem',
        }}
      />

      {error && (
        <p style={{ color: 'var(--status-danger)', fontSize: '0.8rem', marginBottom: '0.75rem' }}>{error}</p>
      )}

      {/* Action Button */}
      <button
        type="button"
        onClick={() => handleAnalyze()}
        disabled={scanning}
        className="pg-btn pg-btn-primary"
        style={{ width: '100%', padding: '0.75rem 1.25rem' }}
      >
        {scanning ? (
          <>
            <Loader2 size={17} style={{ animation: 'spin 0.9s linear infinite' }} />
            Analyzing Snippet...
          </>
        ) : (
          <>
            Analyze Copy <ArrowRight size={16} />
          </>
        )}
      </button>

      {/* Result Area */}
      <AnimatePresence mode="wait">
        {result && (
          <motion.div
            key={result.snippet + result.isDarkPattern}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            style={{
              marginTop: '1rem',
              padding: '1rem',
              borderRadius: '12px',
              background: result.isDarkPattern ? 'var(--status-danger-bg)' : 'var(--status-success-bg)',
              border: `1px solid ${result.isDarkPattern ? 'var(--status-danger-border)' : 'var(--status-success-border)'}`,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.6rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {result.isDarkPattern ? (
                  <ShieldAlert size={18} color="var(--status-danger)" />
                ) : (
                  <ShieldCheck size={18} color="var(--status-success)" />
                )}
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: '0.92rem',
                    color: result.isDarkPattern ? 'var(--status-danger)' : 'var(--status-success)',
                  }}
                >
                  {result.isDarkPattern ? 'Dark Pattern Detected' : 'Clean & Ethical Copy'}
                </span>
              </div>

              {result.category && (
                <span className="pg-badge pg-badge-danger">{result.category}</span>
              )}
            </div>

            {/* Confidence Progress */}
            <div style={{ marginBottom: '0.65rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                <span>Model Confidence</span>
                <span style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                  {confidencePct}%
                </span>
              </div>
              <div style={{ height: '6px', borderRadius: '9999px', background: 'rgba(148, 163, 184, 0.22)', overflow: 'hidden' }}>
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${confidencePct}%` }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    height: '100%',
                    borderRadius: '9999px',
                    background: result.isDarkPattern ? 'var(--status-danger)' : 'var(--status-success)',
                  }}
                />
              </div>
            </div>

            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
              {result.isDarkPattern
                ? CATEGORY_TIPS[result.category] || 'This snippet uses persuasive framing engineered to nudge user behavior.'
                : 'No manipulative urgency, guilt-tripping, or hidden cost phrasing was detected in this snippet.'}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
