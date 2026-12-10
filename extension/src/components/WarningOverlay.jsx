import React, { useState } from 'react';

/**
 * Isolated Warning Overlay Component mounted inside Shadow DOM
 */
export const WarningOverlay = ({ snippet, confidence = 0.9, patternType = 'Dark Pattern', onDismiss }) => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const confidencePct = Math.round((confidence || 0) * 100);
  const isCritical = confidence >= 0.85;
  const accentColor = isCritical ? '#e11d48' : '#d97706';
  const badgeBg = isCritical ? 'rgba(225, 29, 72, 0.14)' : 'rgba(217, 119, 6, 0.14)';
  const badgeText = isCritical ? '#fda4af' : '#fcd34d';
  const badgeBorder = isCritical ? 'rgba(225, 29, 72, 0.35)' : 'rgba(217, 119, 6, 0.35)';

  return (
    <div
      style={{
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        margin: '6px 0',
        padding: '10px 12px',
        background: '#111827',
        border: '1px solid rgba(148, 163, 184, 0.22)',
        borderLeft: `4px solid ${accentColor}`,
        borderRadius: '10px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.28)',
        color: '#f8fafc',
        fontSize: '12.5px',
        lineHeight: 1.4,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        maxWidth: '560px',
        zIndex: 999999,
      }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '4px' }}>
          <span
            style={{
              background: badgeBg,
              color: badgeText,
              border: `1px solid ${badgeBorder}`,
              padding: '2px 8px',
              borderRadius: '9999px',
              fontSize: '10.5px',
              fontWeight: 700,
              letterSpacing: '0.02em',
            }}
          >
            {patternType || 'Dark Pattern'}
          </span>
          <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
            {confidencePct}% confidence
          </span>
        </div>
        <div style={{ color: '#e2e8f0', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Flagged text: <span style={{ color: '#ffffff', fontStyle: 'italic' }}>"{snippet}"</span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          setDismissed(true);
          if (onDismiss) onDismiss();
        }}
        style={{
          background: 'rgba(255, 255, 255, 0.08)',
          border: '1px solid rgba(255, 255, 255, 0.16)',
          color: '#e2e8f0',
          padding: '5px 10px',
          borderRadius: '7px',
          fontSize: '11px',
          fontWeight: 600,
          cursor: 'pointer',
          flexShrink: 0,
        }}
      >
        Dismiss
      </button>
    </div>
  );
};
