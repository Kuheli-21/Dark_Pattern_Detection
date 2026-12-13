import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShieldAlert,
  ShieldCheck,
  Clock,
  Sparkles,
  CheckSquare,
  Square,
  AlertTriangle,
  Loader2,
  Eye
} from 'lucide-react';
import { scanSnippets } from '../api/dashboard.api';

const TRAPS = [
  {
    id: 'scarcity',
    category: 'Fake Scarcity',
    severity: 'High Risk',
    confidence: 0.94,
    text: 'Hurry! Only 1 unit left in stock — 24 people are checking out right now!',
    explanation:
      'Synthetic scarcity and unverified viewer counters pressure buyers into skipping price comparison.'
  },
  {
    id: 'preselection',
    category: 'Preselection',
    severity: 'Medium Risk',
    confidence: 0.91,
    text: 'Include Priority Damage Shield (+$18.99/mo auto-renewing warranty)',
    explanation:
      'Pre-checked paid protection plans silently inflate cart value unless the shopper actively opts out.'
  },
  {
    id: 'hidden-cost',
    category: 'Hidden Costs',
    severity: 'High Risk',
    confidence: 0.93,
    text: 'Mandatory Platform Convenience & Handling Fee: $12.50',
    explanation:
      'Unavoidable surcharges revealed only on the final payment step obscure the true advertised price.'
  },
  {
    id: 'confirmshaming',
    category: 'Confirmshaming',
    severity: 'Medium Risk',
    confidence: 0.89,
    text: 'No thanks, I prefer paying full price and losing member perks.',
    explanation:
      'Guilt-inducing decline labels shame users emotionally for turning down an upsell or newsletter.'
  }
];

export function CheckoutSimulator() {
  const [protectedMode, setProtectedMode] = useState(true);
  const [warrantyChecked, setWarrantyChecked] = useState(true);
  const [selectedTrapId, setSelectedTrapId] = useState('scarcity');
  const [secondsLeft, setSecondsLeft] = useState(289);
  const [aiVerifying, setAiVerifying] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    const id = setInterval(() => {
      setSecondsLeft((prev) => (prev <= 12 ? 295 : prev - 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const basePrice = 149.0;
  const warrantyPrice = warrantyChecked ? 18.99 : 0;
  const hiddenFee = 12.5;
  const totalPrice = (basePrice + warrantyPrice + hiddenFee).toFixed(2);

  const selectedTrap = TRAPS.find((t) => t.id === selectedTrapId) || TRAPS[0];

  const handleSelectTrap = (id) => {
    setSelectedTrapId(id);
    setAiResult(null);
    setAiError('');
  };

  const handleVerifyWithAi = async () => {
    setAiVerifying(true);
    setAiError('');
    setAiResult(null);
    try {
      const res = await scanSnippets({
        url: 'https://simulator.patternguard.local/checkout',
        domain: 'simulator.local',
        textSnippets: [selectedTrap.text]
      });
      const first = res?.results?.[0];
      if (first) {
        setAiResult(first);
      } else {
        setAiError('No response returned by backend.');
      }
    } catch (err) {
      setAiError(
        err.friendlyMessage ||
          err.response?.data?.error ||
          'Could not check right now. Make sure the PatternGuard service is running.'
      );
    } finally {
      setAiVerifying(false);
    }
  };

  return (
    <div
      className="pg-card"
      style={{
        overflow: 'hidden',
        boxShadow: 'var(--shadow-lg)'
      }}
    >
      {/* Simulator Control Bar */}
      <div
        style={{
          padding: '0.85rem 1.15rem',
          borderBottom: '1px solid var(--border-subtle)',
          background: 'var(--bg-surface-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <span
            style={{
              width: '9px',
              height: '9px',
              borderRadius: '999px',
              background: protectedMode ? 'var(--accent-primary)' : 'var(--status-danger)',
              boxShadow: protectedMode
                ? '0 0 0 3px var(--accent-primary-soft)'
                : '0 0 0 3px var(--status-danger-bg)'
            }}
          />
          <span className="mono" style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
            DEMO CHECKOUT // {protectedMode ? '4 TRICKS SPOTTED' : 'NORMAL STORE VIEW'}
          </span>
        </div>

        {/* Tactile ON / OFF Switch */}
        <div
          role="group"
          aria-label="PatternGuard Protection Toggle"
          style={{
            display: 'inline-flex',
            padding: '0.2rem',
            borderRadius: '9px',
            background: 'var(--bg-surface-muted)',
            border: '1px solid var(--border-subtle)'
          }}
        >
          <button
            type="button"
            onClick={() => setProtectedMode(false)}
            style={{
              border: 'none',
              borderRadius: '7px',
              padding: '0.32rem 0.72rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              background: !protectedMode ? 'var(--bg-surface)' : 'transparent',
              color: !protectedMode ? 'var(--text-primary)' : 'var(--text-muted)',
              boxShadow: !protectedMode ? 'var(--shadow-xs)' : 'none',
              transition: 'all 0.14s ease'
            }}
          >
            Protection OFF
          </button>
          <button
            type="button"
            onClick={() => setProtectedMode(true)}
            style={{
              border: 'none',
              borderRadius: '7px',
              padding: '0.32rem 0.72rem',
              fontSize: '0.75rem',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.35rem',
              background: protectedMode ? 'var(--accent-primary)' : 'transparent',
              color: protectedMode ? 'var(--accent-primary-contrast)' : 'var(--text-muted)',
              boxShadow: protectedMode ? 'var(--shadow-xs)' : 'none',
              transition: 'all 0.14s ease'
            }}
          >
            <ShieldCheck size={13} /> Protection ON
          </button>
        </div>
      </div>

      {/* Simulated Storefront Body */}
      <div style={{ padding: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        {/* Product Row */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.75rem',
            paddingBottom: '0.75rem',
            borderBottom: '1px dashed var(--border-subtle)'
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: '0.68rem', color: 'var(--text-muted)', letterSpacing: '0.06em' }}>
              NOVA AUDIO STORE • CART STEP 3 OF 3
            </div>
            <div style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: '1.02rem', color: 'var(--text-primary)' }}>
              Studio ANC Wireless Headphones
            </div>
          </div>
          <div className="mono" style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            $149.00
          </div>
        </div>

        {/* Trap 1: Fake Scarcity + Timer */}
        <div
          onClick={() => protectedMode && handleSelectTrap('scarcity')}
          style={{
            padding: '0.72rem 0.85rem',
            borderRadius: '9px',
            border: protectedMode
              ? selectedTrapId === 'scarcity'
                ? '1.5px solid var(--status-danger)'
                : '1px solid var(--status-danger-border)'
              : '1px solid var(--border-subtle)',
            borderLeft: protectedMode ? '4px solid var(--status-danger)' : undefined,
            background: protectedMode ? 'var(--status-danger-bg)' : 'var(--bg-surface-subtle)',
            cursor: protectedMode ? 'pointer' : 'default',
            transition: 'all 0.15s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.84rem', fontWeight: 600, color: 'var(--text-primary)' }}>
              <Clock size={15} style={{ color: 'var(--status-danger)' }} />
              <span>Hurry! Only 1 unit left — 24 people viewing right now!</span>
            </div>
            <span className="mono" style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--status-danger)' }}>
              {mins}:{secs}
            </span>
          </div>
          {protectedMode && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.45rem' }}>
              <span className="pg-badge pg-badge-danger" style={{ fontSize: '0.67rem' }}>
                <ShieldAlert size={11} /> FAKE SCARCITY • 94%
              </span>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                <Eye size={12} /> Click to inspect
              </span>
            </div>
          )}
        </div>

        {/* Trap 2: Preselected Warranty */}
        <div
          onClick={() => {
            if (protectedMode) handleSelectTrap('preselection');
          }}
          style={{
            padding: '0.72rem 0.85rem',
            borderRadius: '9px',
            border: protectedMode
              ? selectedTrapId === 'preselection'
                ? '1.5px solid var(--status-warning)'
                : '1px solid var(--status-warning-border)'
              : '1px solid var(--border-subtle)',
            borderLeft: protectedMode ? '4px solid var(--status-warning)' : undefined,
            background: protectedMode ? 'var(--status-warning-bg)' : 'var(--bg-surface-subtle)',
            cursor: protectedMode ? 'pointer' : 'default',
            transition: 'all 0.15s ease'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.65rem' }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setWarrantyChecked((prev) => !prev);
                if (protectedMode) handleSelectTrap('preselection');
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                border: 'none',
                background: 'transparent',
                padding: 0,
                cursor: 'pointer',
                textAlign: 'left',
                color: 'var(--text-primary)',
                fontSize: '0.84rem',
                fontWeight: 600
              }}
            >
              {warrantyChecked ? (
                <CheckSquare size={17} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              ) : (
                <Square size={17} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
              )}
              <span>Priority Damage Shield (+$18.99/mo auto-renewing)</span>
            </button>
            <span className="mono" style={{ fontSize: '0.82rem', fontWeight: 700, color: warrantyChecked ? 'var(--text-primary)' : 'var(--text-muted)' }}>
              {warrantyChecked ? '+$18.99' : '$0.00'}
            </span>
          </div>
          {protectedMode && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '0.45rem', flexWrap: 'wrap', gap: '0.4rem' }}>
              <span className="pg-badge pg-badge-warning" style={{ fontSize: '0.67rem' }}>
                <AlertTriangle size={11} /> PRESELECTION • 91%
              </span>
              {warrantyChecked && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setWarrantyChecked(false);
                  }}
                  style={{
                    border: 'none',
                    background: 'var(--bg-surface)',
                    color: 'var(--text-primary)',
                    borderRadius: '6px',
                    padding: '0.18rem 0.5rem',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-xs)'
                  }}
                >
                  Uncheck sneaky add-on
                </button>
              )}
            </div>
          )}
        </div>

        {/* Trap 3: Hidden Costs */}
        <div
          onClick={() => protectedMode && handleSelectTrap('hidden-cost')}
          style={{
            padding: '0.72rem 0.85rem',
            borderRadius: '9px',
            border: protectedMode
              ? selectedTrapId === 'hidden-cost'
                ? '1.5px solid var(--status-danger)'
                : '1px solid var(--status-danger-border)'
              : '1px solid var(--border-subtle)',
            borderLeft: protectedMode ? '4px solid var(--status-danger)' : undefined,
            background: protectedMode ? 'var(--status-danger-bg)' : 'var(--bg-surface-subtle)',
            cursor: protectedMode ? 'pointer' : 'default'
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.84rem' }}>
            <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
              Mandatory Convenience &amp; Handling Fee
            </span>
            <span className="mono" style={{ fontWeight: 700, color: 'var(--status-danger)' }}>
              +$12.50
            </span>
          </div>
          {protectedMode && (
            <div style={{ marginTop: '0.42rem' }}>
              <span className="pg-badge pg-badge-danger" style={{ fontSize: '0.67rem' }}>
                <ShieldAlert size={11} /> HIDDEN COSTS • 93%
              </span>
            </div>
          )}
        </div>

        {/* Cart Total & Trap 4: Confirmshaming Decline */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
            paddingTop: '0.35rem'
          }}
        >
          <div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>Total Due Today</div>
            <div className="mono" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--text-primary)' }}>
              ${totalPrice}
            </div>
          </div>

          <button
            type="button"
            onClick={() => protectedMode && handleSelectTrap('confirmshaming')}
            className="pg-btn pg-btn-secondary"
            style={{
              fontSize: '0.76rem',
              padding: '0.5rem 0.8rem',
              borderColor:
                protectedMode && selectedTrapId === 'confirmshaming'
                  ? 'var(--status-warning)'
                  : 'var(--border-subtle)',
              background: protectedMode ? 'var(--status-warning-bg)' : 'var(--bg-surface)'
            }}
          >
            &ldquo;No thanks, I prefer paying full price&rdquo;
            {protectedMode && (
              <span className="pg-badge pg-badge-warning" style={{ fontSize: '0.64rem', marginLeft: '0.3rem' }}>
                SHAME
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Forensic Drawer at Bottom */}
      <AnimatePresence mode="wait">
        {protectedMode ? (
          <motion.div
            key={selectedTrap.id}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            style={{
              padding: '0.95rem 1.15rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-muted)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '0.45rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <span className="pg-badge pg-badge-accent">{selectedTrap.category}</span>
                <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Preview Match ({Math.round(selectedTrap.confidence * 100)}%)
                </span>
              </div>

              <button
                type="button"
                onClick={handleVerifyWithAi}
                disabled={aiVerifying}
                className="pg-btn pg-btn-ink"
                style={{ padding: '0.32rem 0.68rem', fontSize: '0.74rem' }}
              >
                {aiVerifying ? <Loader2 size={12} className="pg-spin" /> : <Sparkles size={12} />}
                {aiVerifying ? 'Checking...' : 'Check Live'}
              </button>
            </div>

            <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              {selectedTrap.explanation}
            </p>

            {aiResult && (
              <div
                style={{
                  marginTop: '0.6rem',
                  padding: '0.5rem 0.7rem',
                  borderRadius: '7px',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  fontSize: '0.78rem'
                }}
              >
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  Result: {aiResult.isDarkPattern ? aiResult.patternType : 'Fair / Normal Text'}
                </span>
                <span className="mono" style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>
                  {Math.round((aiResult.confidence || 0) * 100)}% confidence
                </span>
              </div>
            )}

            {aiError && (
              <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: 'var(--status-danger)' }}>
                {aiError}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="unprotected-note"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{
              padding: '0.8rem 1.15rem',
              borderTop: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface-muted)',
              fontSize: '0.8rem',
              color: 'var(--text-muted)'
            }}
          >
            Notice how deceptive cues blend into everyday checkout copy when PatternGuard is turned off. Switch <strong>Protection ON</strong> above to expose them.
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
