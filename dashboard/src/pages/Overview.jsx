import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Search,
  ShieldAlert,
  Globe,
  TrendingUp,
  ArrowUpRight,
  ExternalLink,
  AlertTriangle,
  Clock,
  RefreshCw,
} from 'lucide-react';
import { TrendsLineChart } from '../components/Charts/TrendsLineChart';
import { ScanRatioPieChart } from '../components/Charts/ScanRatioPieChart';
import { getOverviewStats } from '../api/dashboard.api';
import { inferCategoryFromText } from '../api/client';

function AnimatedNumber({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const target = Number(value) || 0;
    if (target === 0) {
      setDisplay(0);
      return;
    }
    const duration = 500;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <>{display.toLocaleString()}</>;
}

export const Overview = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalScans: 0,
    totalDetections: 0,
    totalWebsitesScanned: 0,
    highRiskWebsites: 0,
    topPatternTypes: [],
    recentActivity: [],
  });

  const fetchOverview = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getOverviewStats();
      if (!data) return;

      const summary = data.summary || {};
      const rawRecent = data.recentDetections || [];
      setStats({
        totalScans: summary.totalScansPerformed ?? 0,
        totalDetections: summary.totalDarkPatternsDetected ?? 0,
        totalWebsitesScanned: summary.totalWebsitesScanned ?? 0,
        highRiskWebsites: summary.highRiskWebsitesCount ?? 0,
        topPatternTypes: data.topPatternTypes || [],
        recentActivity: rawRecent.map((act) => ({
          id: act._id || act.id,
          domain: act.websiteId?.domain || 'unknown',
          snippet: act.snippetText || '',
          patternType:
            act.patternType && act.patternType !== 'dark-pattern'
              ? act.patternType
              : inferCategoryFromText(act.snippetText),
          confidence: Number(act.confidence ?? 0),
          timestamp: act.createdAt,
          url: act.sourceUrl || '#',
        })),
      });
    } catch (err) {
      console.error('Failed to fetch overview data:', err);
      setError(
        err.friendlyMessage ||
          err.response?.data?.error?.message ||
          'Failed to fetch overview telemetry from backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const detectionRate = ((stats.totalDetections / Math.max(1, stats.totalScans)) * 100).toFixed(1);
  const maxPatternCount = Math.max(1, ...stats.topPatternTypes.map((p) => p.count || 0));

  const kpis = [
    {
      label: 'Total Snippets Scanned',
      value: stats.totalScans,
      hint: `${stats.totalWebsitesScanned} unique domains monitored`,
      icon: Search,
      color: '#4f46e5',
    },
    {
      label: 'Dark Patterns Flagged',
      value: stats.totalDetections,
      hint: `${detectionRate}% manipulation density`,
      icon: ShieldAlert,
      color: '#e11d48',
    },
    {
      label: 'Websites Tracked',
      value: stats.totalWebsitesScanned,
      hint: `${stats.highRiskWebsites} flagged with active threats`,
      icon: Globe,
      color: '#0891b2',
    },
    {
      label: 'High-Risk Domains',
      value: stats.highRiskWebsites,
      hint: 'Click to open risk leaderboard',
      icon: TrendingUp,
      color: '#d97706',
      onClick: () => navigate('/website-scores'),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}
    >
      {/* Clean Welcome Strip */}
      <div
        className="pg-card"
        style={{
          padding: '1.4rem 1.65rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          background: 'linear-gradient(120deg, var(--bg-surface) 0%, var(--accent-primary-soft) 100%)',
        }}
      >
        <div>
          <span className="pg-badge pg-badge-accent" style={{ marginBottom: '0.5rem' }}>
            Live Telemetry Active
          </span>
          <h1 style={{ fontSize: '1.45rem', fontWeight: 800 }}>UX Manipulation Overview</h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
            Monitor deceptive UI patterns captured by your extension and live scanner in real time.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <button type="button" onClick={() => navigate('/history')} className="pg-btn pg-btn-secondary">
            Browse History <ArrowUpRight size={15} />
          </button>
          <button type="button" onClick={() => navigate('/website-scores')} className="pg-btn pg-btn-primary">
            Risk Leaderboard <ArrowUpRight size={15} />
          </button>
        </div>
      </div>

      {/* Backend Connection Error Banner */}
      {error && (
        <div
          className="pg-card"
          style={{
            padding: '1rem 1.25rem',
            background: 'var(--status-danger-bg)',
            borderColor: 'var(--status-danger-border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.75rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--status-danger)', fontSize: '0.9rem', fontWeight: 600 }}>
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
          <button type="button" onClick={fetchOverview} className="pg-btn pg-btn-secondary" style={{ padding: '0.45rem 0.85rem', fontSize: '0.82rem' }}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      )}

      {/* KPI Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '1rem',
        }}
      >
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              onClick={kpi.onClick}
              className={`pg-card ${kpi.onClick ? 'pg-card-interactive' : ''}`}
              style={{
                padding: '1.25rem',
                cursor: kpi.onClick ? 'pointer' : 'default',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.7rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {kpi.label}
                </span>
                <div
                  style={{
                    width: '34px',
                    height: '34px',
                    borderRadius: '9px',
                    background: `${kpi.color}18`,
                    color: kpi.color,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Icon size={17} />
                </div>
              </div>

              {loading ? (
                <div className="pg-skeleton" style={{ height: '32px', width: '90px' }} />
              ) : (
                <div style={{ fontSize: '1.85rem', fontWeight: 800, fontFamily: 'var(--font-heading)', lineHeight: 1.1 }}>
                  <AnimatedNumber value={kpi.value} />
                </div>
              )}

              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{kpi.hint}</div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '1.25rem',
        }}
      >
        <div style={{ gridColumn: 'span 1' }}>
          <TrendsLineChart />
        </div>
        <div>
          <ScanRatioPieChart totalScans={stats.totalScans} totalDetections={stats.totalDetections} />
        </div>
      </div>

      {/* Bottom Row: Top Pattern Breakdown + Recent Detections */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))',
          gap: '1.25rem',
        }}
      >
        {/* Top Pattern Categories */}
        <div className="pg-card" style={{ padding: '1.35rem' }}>
          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>Top Detected Categories</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              Most frequent deceptive tactics observed
            </p>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="pg-skeleton" style={{ height: '32px', width: '100%' }} />
              ))}
            </div>
          ) : stats.topPatternTypes.length === 0 ? (
            <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No category breakdown available yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
              {stats.topPatternTypes.slice(0, 6).map((item, idx) => {
                const name = item.patternType || item.type || 'dark-pattern';
                const pct = Math.round(((item.count || 0) / maxPatternCount) * 100);
                return (
                  <div key={name + idx}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.32rem' }}>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{name}</span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                        {(item.count || 0).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ height: '7px', borderRadius: '9999px', background: 'var(--bg-surface-muted)', overflow: 'hidden' }}>
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.05 }}
                        style={{
                          height: '100%',
                          borderRadius: '9999px',
                          background: 'var(--accent-gradient)',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Flagged Snippets */}
        <div className="pg-card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                <AlertTriangle size={17} color="var(--status-warning)" />
                Recent Detections
              </h3>
              <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
                Latest flagged copy across monitored sites
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/history')}
              className="pg-btn pg-btn-ghost"
              style={{ padding: '0.35rem 0.65rem', fontSize: '0.8rem', color: 'var(--accent-primary)' }}
            >
              View All
            </button>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="pg-skeleton" style={{ height: '58px', width: '100%' }} />
              ))}
            </div>
          ) : stats.recentActivity.length === 0 ? (
            <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No detections logged yet. Try scanning a page or snippet!
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {stats.recentActivity.slice(0, 5).map((act) => (
                <div
                  key={act.id}
                  onClick={() => navigate(`/history?domain=${encodeURIComponent(act.domain)}`)}
                  style={{
                    padding: '0.8rem 0.95rem',
                    borderRadius: '11px',
                    background: 'var(--bg-surface-muted)',
                    border: '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'border-color 0.16s ease, background-color 0.16s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-strong)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'transparent';
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <span style={{ fontWeight: 700, fontSize: '0.84rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                      {act.domain} <ExternalLink size={12} color="var(--text-muted)" />
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <span className="pg-badge pg-badge-danger" style={{ fontSize: '0.7rem', padding: '0.15rem 0.5rem' }}>
                        {act.patternType}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                        {Math.round(act.confidence * 100)}%
                      </span>
                    </div>
                  </div>
                  <p
                    style={{
                      fontSize: '0.82rem',
                      color: 'var(--text-secondary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    "{act.snippet}"
                  </p>
                  {act.timestamp && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.71rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                      <Clock size={11} />
                      {new Date(act.timestamp).toLocaleDateString()}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};
