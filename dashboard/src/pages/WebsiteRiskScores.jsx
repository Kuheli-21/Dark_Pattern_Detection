import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Globe,
  ArrowUpDown,
  ShieldAlert,
  ShieldCheck,
  X,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { getWebsiteScores, getDetections } from '../api/dashboard.api';

function getRiskMeta(score) {
  if (score >= 70) return { label: 'HIGH RISK', badge: 'pg-badge pg-badge-danger', color: 'var(--status-danger)' };
  if (score >= 35) return { label: 'MODERATE', badge: 'pg-badge pg-badge-warning', color: 'var(--status-warning)' };
  return { label: 'LOW RISK', badge: 'pg-badge pg-badge-success', color: 'var(--status-success)' };
}

export function WebsiteRiskScores() {
  const [websites, setWebsites] = useState([]);
  const [sortBy, setSortBy] = useState('riskScore');
  const [order, setOrder] = useState('desc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedSite, setSelectedSite] = useState(null);
  const [siteDetections, setSiteDetections] = useState([]);
  const [drawerLoading, setDrawerLoading] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getWebsiteScores({ limit: 50, sortBy, order });
        if (active) setWebsites(res.websites || []);
      } catch (err) {
        if (active) setError(err.friendlyMessage || 'Failed to load website risk scores.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [sortBy, order]);

  const handleOpenDomain = async (site) => {
    setSelectedSite(site);
    setSiteDetections([]);
    setDrawerLoading(true);
    try {
      const res = await getDetections({ domain: site.domain, limit: 10 });
      setSiteDetections(res.detections || []);
    } catch {
      setSiteDetections([]);
    } finally {
      setDrawerLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
      {/* Sort Bar */}
      <div
        className="pg-card"
        style={{
          padding: '0.9rem 1.2rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <Globe size={17} style={{ color: 'var(--accent-primary)' }} />
          <span style={{ fontWeight: 700, fontSize: '0.92rem' }}>
            {websites.length} Checked Websites
          </span>
          <span style={{ fontSize: '0.79rem', color: 'var(--text-muted)' }}>
            — Click any site card to see what tricks were found
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          {[
            { label: 'Highest Risk', s: 'riskScore', o: 'desc' },
            { label: 'Most Flagged', s: 'totalDetections', o: 'desc' },
            { label: 'Most Checked', s: 'totalScans', o: 'desc' },
            { label: 'Lowest Risk', s: 'riskScore', o: 'asc' }
          ].map((opt) => {
            const active = sortBy === opt.s && order === opt.o;
            return (
              <button
                key={opt.label}
                type="button"
                onClick={() => {
                  setSortBy(opt.s);
                  setOrder(opt.o);
                }}
                className="pg-btn"
                style={{
                  padding: '0.35rem 0.72rem',
                  fontSize: '0.77rem',
                  borderRadius: '8px',
                  background: active ? 'var(--accent-primary)' : 'var(--bg-surface-muted)',
                  color: active ? 'var(--accent-primary-contrast)' : 'var(--text-secondary)'
                }}
              >
                <ArrowUpDown size={12} /> {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {error && (
        <div
          className="pg-card"
          style={{
            padding: '1rem',
            background: 'var(--status-danger-bg)',
            borderColor: 'var(--status-danger-border)',
            color: 'var(--status-danger)'
          }}
        >
          {error}
        </div>
      )}

      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1rem' }}>
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="pg-skeleton" style={{ height: '165px' }} />
          ))}
        </div>
      ) : websites.length === 0 ? (
        <div className="pg-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No websites checked yet. Browse with the PatternGuard extension to see safety scores here.
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(295px, 1fr))', gap: '1rem' }}>
          {websites.map((site) => {
            const score = Math.round(site.riskScore ?? 0);
            const meta = getRiskMeta(score);
            return (
              <button
                key={site._id || site.domain}
                type="button"
                onClick={() => handleOpenDomain(site)}
                className="pg-card pg-card-interactive"
                style={{
                  padding: '1.2rem',
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.85rem'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
                  <span
                    className="mono"
                    style={{
                      fontWeight: 700,
                      fontSize: '0.92rem',
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {site.domain}
                  </span>
                  <span className={meta.badge} style={{ fontSize: '0.66rem', flexShrink: 0 }}>
                    {meta.label}
                  </span>
                </div>

                {/* Risk Meter */}
                <div style={{ width: '100%' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.35rem' }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Risk Score</span>
                    <span className="mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: meta.color }}>
                      {score}
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>/100</span>
                    </span>
                  </div>
                  <div style={{ height: '7px', borderRadius: '999px', background: 'var(--bg-surface-muted)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${Math.max(3, Math.min(100, score))}%`,
                        height: '100%',
                        background: meta.color,
                        borderRadius: '999px'
                      }}
                    />
                  </div>
                </div>

                <div
                  style={{
                    width: '100%',
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                    paddingTop: '0.55rem',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.78rem'
                  }}
                >
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Tricks Found</div>
                    <div className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {(site.totalDetections ?? 0).toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Items Checked</div>
                    <div className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                      {(site.totalScans ?? 0).toLocaleString()}
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Domain Deep-Dive Drawer */}
      <AnimatePresence>
        {selectedSite && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedSite(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 80,
              background: 'rgba(11, 12, 15, 0.56)',
              backdropFilter: 'blur(4px)',
              display: 'flex',
              justifyContent: 'flex-end'
            }}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.2 }}
              onClick={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '470px',
                height: '100%',
                background: 'var(--bg-surface)',
                borderLeft: '1px solid var(--border-strong)',
                padding: '1.5rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.15rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--accent-primary)', fontWeight: 700 }}>
                    WEBSITE SAFETY REPORT
                  </div>
                  <h3 className="mono" style={{ margin: '0.15rem 0 0', fontSize: '1.18rem', fontWeight: 700 }}>
                    {selectedSite.domain}
                  </h3>
                </div>
                <button type="button" onClick={() => setSelectedSite(null)} className="pg-btn pg-btn-ghost" style={{ padding: '0.35rem' }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.6rem' }}>
                <div style={{ padding: '0.75rem', borderRadius: '9px', background: 'var(--bg-surface-muted)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Risk Score</div>
                  <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: getRiskMeta(selectedSite.riskScore).color }}>
                    {Math.round(selectedSite.riskScore ?? 0)}/100
                  </div>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: '9px', background: 'var(--bg-surface-muted)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Flagged</div>
                  <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                    {(selectedSite.totalDetections ?? 0).toLocaleString()}
                  </div>
                </div>
                <div style={{ padding: '0.75rem', borderRadius: '9px', background: 'var(--bg-surface-muted)' }}>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Checked</div>
                  <div className="mono" style={{ fontSize: '1.1rem', fontWeight: 800 }}>
                    {(selectedSite.totalScans ?? 0).toLocaleString()}
                  </div>
                </div>
              </div>

              <div>
                <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.95rem', margin: '0 0 0.65rem' }}>
                  Recent Alerts on {selectedSite.domain}
                </h4>

                {drawerLoading ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-muted)', fontSize: '0.84rem' }}>
                    <Loader2 size={15} className="pg-spin" /> Loading alerts...
                  </div>
                ) : siteDetections.length === 0 ? (
                  <div
                    style={{
                      padding: '1rem',
                      borderRadius: '9px',
                      background: 'var(--status-success-bg)',
                      border: '1px solid var(--status-success-border)',
                      color: 'var(--status-success)',
                      fontSize: '0.84rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem'
                    }}
                  >
                    <ShieldCheck size={16} /> No misleading tricks saved for this website.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                    {siteDetections.map((det) => (
                      <div
                        key={det._id}
                        style={{
                          padding: '0.78rem',
                          borderRadius: '9px',
                          background: 'var(--bg-surface-subtle)',
                          border: '1px solid var(--border-subtle)'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                          <span className="pg-badge pg-badge-danger" style={{ fontSize: '0.66rem' }}>
                            <ShieldAlert size={11} /> {det.patternType || 'Flagged'}
                          </span>
                          <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {Math.round((det.confidence || 0) * 100)}%
                          </span>
                        </div>
                        <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                          &ldquo;{det.snippetText}&rdquo;
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '0.8rem', borderTop: '1px solid var(--border-subtle)' }}>
                <Link
                  to={`/history?domain=${encodeURIComponent(selectedSite.domain)}`}
                  className="pg-btn pg-btn-ink"
                  style={{ width: '100%', textDecoration: 'none' }}
                >
                  Open Full History for {selectedSite.domain} <ArrowRight size={15} />
                </Link>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
