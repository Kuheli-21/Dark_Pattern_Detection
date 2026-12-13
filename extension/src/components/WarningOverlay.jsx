import { useState } from 'react';

/**
 * Isolated Warning Overlay Component mounted inside Shadow DOM
 */
export const WarningOverlay = ({
  snippet,
  confidence = 0.9,
  patternType = 'Dark Pattern',
  onDismiss
}) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const confidencePct = Math.round((confidence || 0) * 100);
  const isCritical = confidence >= 0.85;
  const accentColor = isCritical ? '#dc2626' : '#d97706';
  const badgeBg = isCritical ? 'rgba(220, 38, 38, 0.16)' : 'rgba(217, 119, 6, 0.16)';
  const badgeText = isCritical ? '#fda4af' : '#fcd34d';
  const badgeBorder = isCritical ? 'rgba(220, 38, 38, 0.38)' : 'rgba(217, 119, 6, 0.38)';

  return (
    <div
      style={{
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        margin: '6px 0',
        padding: '10px 12px',
        background: '#13151b',
        border: '1px solid rgba(255, 255, 255, 0.14)',
        borderLeft: `4px solid ${accentColor}`,
        borderRadius: '10px',
        boxShadow: '0 10px 28px rgba(0, 0, 0, 0.38)',
        color: '#f3f4f6',
        fontSize: '12.5px',
        lineHeight: 1.4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        maxWidth: '560px',
        zIndex: 999999
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '7px',
            marginBottom: '4px',
            flexWrap: 'wrap'
          }}
        >
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '0.03em',
              textTransform: 'uppercase',
              padding: '2px 6px',
              borderRadius: '5px',
              background: badgeBg,
              color: badgeText,
              border: `1px solid ${badgeBorder}`
            }}
          >
            PatternGuard • {patternType}
          </span>
          <span
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: '10.5px',
              fontWeight: 600,
              color: '#a1a7b3'
            }}
          >
            {confidencePct}% confidence
          </span>
        </div>

        <div
          style={{
            color: '#e5e7eb',
            fontSize: '12px',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical'
          }}
        >
          &ldquo;{snippet}&rdquo;
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          if (typeof onDismiss === 'function') onDismiss();
        }}
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.14)',
          color: '#f3f4f6',
          borderRadius: '7px',
          padding: '4px 9px',
          fontSize: '11px',
          fontWeight: 600,
          cursor: 'pointer',
          flexShrink: 0
        }}
      >
        Dismiss
      </button>
    </div>
  );
};
