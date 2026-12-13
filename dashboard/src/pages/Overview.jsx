import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Globe,
  ShieldAlert,
  Activity,
  BarChart3,
  ArrowRight,
  Copy,
  Check,
  RefreshCw,
  Filter
} from 'lucide-react';
import { getOverviewStats } from '../api/dashboard.api';
import { TrendsLineChart } from '../components/Charts/TrendsLineChart';
import { ScanRatioPieChart } from '../components/Charts/ScanRatioPieChart';

function riskBadgeClass(score) {
  if (score >= 70) return 'pg-badge pg-badge-danger';
  if (score >= 35) return 'pg-badge pg-badge-warning';
  return 'pg-badge pg-badge-success';
}

export function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [copiedId, setCopiedId] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getOverviewStats();
      setStats(res);
    } catch (err) {
      setError(err.friendlyMessage || 'Could not load overview metrics from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const summary = stats?.summary || {};
  const topPatterns = stats?.topPatternTypes || [];
  const recentDetections = stats?.recentDetections || [];

  const filteredDetections = selectedCategory
    ? recentDetections.filter((d) => (d.patternType || 'Unknown') === selectedCategory)
    : recentDetections;

  const maxCategoryCount = Math.max(1, ...topPatterns.map((p) => p.count || 0));

  const handleCopySnippet = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text || '');
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {
      // Clipboard unsupported
    }
  };

  const kpis = [
    {
      label: 'Websites Checked',
      value: summary.totalWebsitesScanned ?? 0,
      sub: 'Tracked across your browser scans',
      icon: Globe,
      tone: 'var(--accent-secondary)'
    },
    {
      label: 'High Risk Websites',
      value: summary.highRiskWebsitesCount ?? 0,
      sub: 'Sites with frequent tricky wording',
      icon: ShieldAlert,
      tone: 'var(--status-danger)'
    },
    {
      label: 'Tricks Caught',
      value: summary.totalDarkPatternsDetected ?? 0,
      sub: `${(summary.totalScansPerformed ?? 0).toLocaleString()} items checked in total`,
      icon: Activity,
      tone: 'var(--accent-primary)'
    },
    {
      label: 'Average Risk Score',
      value: `${Math.round(summary.averageRiskScore ?? 0)} / 100`,
      sub: 'Overall trick level across sites',
      icon: BarChart3,
      tone: 'var(--status-warning)'
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
      {/* Top Toolbar */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          LIVE ACTIVITY SUMMARY
        </div>
        <button
          type="button"
          onClick={loadData}
          disabled={loading}
          className="pg-btn pg-btn-secondary"
          style={{ padding: '0.44rem 0.85rem', fontSize: '0.8rem' }}
        >
          <RefreshCw size={14} className={loading ? 'pg-spin' : ''} /> Refresh Data
        </button>
      </div>

      {error && (
        <div
          className="pg-card"
          style={{
            padding: '1rem 1.2rem',
            background: 'var(--status-danger-bg)',
            borderColor: 'var(--status-danger-border)',
            color: 'var(--status-danger)',
            fontSize: '0.88rem'
          }}
        >
          {error}
        </div>
      )}

      {/* KPI Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(225px, 1fr))', gap: '1rem' }}>
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2, delay: idx * 0.04 }}
              className="pg-card pg-card-interactive"
              style={{ padding: '1.15rem 1.25rem' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.7rem' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{kpi.label}</span>
                <div
                  style={{
                    width: '30px',
                    height: '30px',
                    borderRadius: '8px',
                    background: 'var(--bg-surface-muted)',
                    border: '1px solid var(--border-subtle)',
                    display: 'grid',
                    placeItems: 'center',
                    color: kpi.tone
                  }}
                >
                  <Icon size={16} />
                </div>
              </div>
              {loading ? (
                <div className="pg-skeleton" style={{ height: '30px', width: '90px' }} />
              ) : (
                <div className="mono" style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
                  {typeof kpi.value === 'number' ? kpi.value.toLocaleString() : kpi.value}
                </div>
              )}
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.35rem' }}>{kpi.sub}</div>
            </motion.div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
        <div style={{ gridColumn: 'span 1' }}>
          <TrendsLineChart />
        </div>
        <div>
          <ScanRatioPieChart
            totalScans={summary.totalScansPerformed ?? 0}
            totalDetections={summary.totalDarkPatternsDetected ?? 0}
          />
        </div>
      </div>

      {/* Bottom Split: Top Categories (Interactive Filter) + Recent Detections */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' }}>
        {/* Left: Interactive Pattern Distribution */}
        <div className="pg-card" style={{ padding: '1.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.04rem', margin: 0, fontWeight: 700 }}>
                Most Common Tricks
              </h3>
              <p style={{ margin: '0.18rem 0 0', fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                Click any bar to filter recent alerts
              </p>
            </div>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className="pg-btn pg-btn-secondary"
                style={{ padding: '0.28rem 0.62rem', fontSize: '0.74rem' }}
              >
                <Filter size={12} /> Clear
              </button>
            )}
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="pg-skeleton" style={{ height: '38px' }} />
              ))}
            </div>
          ) : topPatterns.length === 0 ? (
            <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              No tricks flagged yet. Browse with the Chrome Extension or try the Live Text Checker.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {topPatterns.map((item) => {
                const name = item.patternType || 'Unclassified';
                const pct = Math.max(6, Math.round(((item.count || 0) / maxCategoryCount) * 100));
                const active = selectedCategory === name;
                return (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setSelectedCategory(active ? '' : name)}
                    style={{
                      width: '100%',
                      textAlign: 'left',
                      padding: '0.65rem 0.8rem',
                      borderRadius: '9px',
                      border: '1px solid',
                      borderColor: active ? 'var(--border-focus)' : 'var(--border-subtle)',
                      background: active ? 'var(--accent-primary-soft)' : 'var(--bg-surface-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.14s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.4rem' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-primary)' }}>{name}</span>
                      <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {(item.count || 0).toLocaleString()}
                      </span>
                    </div>
                    <div style={{ height: '6px', borderRadius: '999px', background: 'var(--bg-surface-muted)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${pct}%`,
                          height: '100%',
                          background: active ? 'var(--accent-primary)' : '#d97706',
                          borderRadius: '999px',
                          transition: 'width 0.3s ease'
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Recent Flagged Detections */}
        <div className="pg-card" style={{ padding: '1.35rem', display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
            <div>
              <h3 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.04rem', margin: 0, fontWeight: 700 }}>
                Recent Alerts {selectedCategory ? `— ${selectedCategory}` : ''}
              </h3>
              <p style={{ margin: '0.18rem 0 0', fontSize: '0.79rem', color: 'var(--text-muted)' }}>
                Latest misleading wording spotted during your scans
              </p>
            </div>
            <Link
              to={selectedCategory ? `/history?patternType=${encodeURIComponent(selectedCategory)}` : '/history'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--accent-primary)',
                textDecoration: 'none'
              }}
            >
              All Logs <ArrowRight size={14} />
            </Link>
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {[1, 2, 3].map((n) => (
                <div key={n} className="pg-skeleton" style={{ height: '62px' }} />
              ))}
            </div>
          ) : filteredDetections.length === 0 ? (
            <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.86rem' }}>
              {selectedCategory
                ? `No recent alerts match "${selectedCategory}".`
                : 'No recent alerts saved yet.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {filteredDetections.slice(0, 6).map((det) => {
                const domain = det.websiteId?.domain || 'unknown';
                const riskScore = Math.round(det.websiteId?.riskScore ?? 0);
                const confPct = Math.round((det.confidence || 0) * 100);
                return (
                  <div
                    key={det._id}
                    style={{
                      padding: '0.75rem 0.9rem',
                      borderRadius: '9px',
                      background: 'var(--bg-surface-subtle)',
                      border: '1px solid var(--border-subtle)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.45rem'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <Link
                          to={`/history?domain=${encodeURIComponent(domain)}`}
                          className="mono"
                          style={{ fontSize: '0.77rem', fontWeight: 700, color: 'var(--text-primary)', textDecoration: 'none' }}
                        >
                          {domain}
                        </Link>
                        <span className={riskBadgeClass(riskScore)} style={{ fontSize: '0.66rem', padding: '0.12rem 0.45rem' }}>
                          {det.patternType || 'Flagged'}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                        <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                          {confPct}%
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySnippet(det._id, det.snippetText)}
                          className="pg-btn pg-btn-ghost"
                          style={{ padding: '0.22rem', borderRadius: '6px' }}
                          title="Copy captured text"
                          aria-label="Copy captured text"
                        >
                          {copiedId === det._id ? (
                            <Check size={13} style={{ color: 'var(--status-success)' }} />
                          ) : (
                            <Copy size={13} />
                          )}
                        </button>
                      </div>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.83rem',
                        color: 'var(--text-secondary)',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden'
                      }}
                    >
                      &ldquo;{det.snippetText}&rdquo;
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
