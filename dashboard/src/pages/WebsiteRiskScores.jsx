import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, ShieldAlert, ArrowUpRight, Globe, AlertTriangle, CheckCircle2, RefreshCw } from 'lucide-react';
import { getWebsiteScores } from '../api/dashboard.api';

export const WebsiteRiskScores = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('riskScore');
  const navigate = useNavigate();

  const fetchScores = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getWebsiteScores({ limit: 50 });
      setItems(res.websites || []);
    } catch (err) {
      console.error('Failed to fetch website scores:', err);
      setError(
        err.friendlyMessage ||
          err.response?.data?.error?.message ||
          'Failed to load domain risk scores from backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchScores();
  }, []);

  const filteredAndSorted = useMemo(() => {
    const filtered = items.filter((item) =>
      (item.domain || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
    return [...filtered].sort((a, b) => (b[sortBy] || 0) - (a[sortBy] || 0));
  }, [items, searchTerm, sortBy]);

  const criticalCount = items.filter((i) => i.riskScore >= 80).length;
  const avgScore =
    items.length > 0
      ? (items.reduce((acc, i) => acc + (i.riskScore || 0), 0) / items.length).toFixed(1)
      : '0.0';

  const getRiskStyle = (score) => {
    if (score >= 80) {
      return {
        label: 'Critical Risk',
        badgeClass: 'pg-badge-danger',
        barColor: 'var(--status-danger)',
      };
    }
    if (score >= 65) {
      return {
        label: 'High Risk',
        badgeClass: 'pg-badge-warning',
        barColor: 'var(--status-warning)',
      };
    }
    return {
      label: 'Moderate Risk',
      badgeClass: 'pg-badge-success',
      barColor: 'var(--status-success)',
    };
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
    >
      {/* Quick Summary Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: '1rem',
        }}
      >
        <div className="pg-card" style={{ padding: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--accent-primary-soft)', color: 'var(--accent-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Globe size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Monitored Domains</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{items.length}</div>
          </div>
        </div>

        <div className="pg-card" style={{ padding: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--status-danger-bg)', color: 'var(--status-danger)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <AlertTriangle size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Critical Domains (80+)</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{criticalCount}</div>
          </div>
        </div>

        <div className="pg-card" style={{ padding: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'var(--status-success-bg)', color: 'var(--status-success)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <CheckCircle2 size={19} />
          </div>
          <div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>Average Risk Index</div>
            <div style={{ fontSize: '1.4rem', fontWeight: 800, fontFamily: 'var(--font-heading)' }}>{avgScore} / 100</div>
          </div>
        </div>
      </div>

      {/* Filter & Sort Controls */}
      <div
        className="pg-card"
        style={{
          padding: '1.1rem 1.25rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.85rem',
        }}
      >
        <div style={{ flex: '1 1 260px', position: 'relative' }}>
          <Search
            size={16}
            style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter websites by domain..."
            className="pg-input"
            style={{ paddingLeft: '2.5rem' }}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)' }}>Sort by:</span>
          {[
            { id: 'riskScore', label: 'Risk Score' },
            { id: 'totalDetections', label: 'Detections' },
            { id: 'totalScans', label: 'Scans' },
          ].map((opt) => {
            const active = sortBy === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSortBy(opt.id)}
                className={active ? 'pg-btn pg-btn-primary' : 'pg-btn pg-btn-secondary'}
                style={{ padding: '0.42rem 0.85rem', fontSize: '0.8rem' }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Domain Cards Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="pg-skeleton" style={{ height: '165px' }} />
          ))}
        </div>
      ) : error ? (
        <div className="pg-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--status-danger)' }}>
          <AlertTriangle size={34} style={{ marginBottom: '0.6rem' }} />
          <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{error}</div>
          <button type="button" onClick={fetchScores} className="pg-btn pg-btn-secondary" style={{ fontSize: '0.84rem' }}>
            <RefreshCw size={14} /> Retry
          </button>
        </div>
      ) : filteredAndSorted.length === 0 ? (
        <div className="pg-card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          <ShieldAlert size={34} style={{ marginBottom: '0.6rem', opacity: 0.45 }} />
          <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>No matching websites</div>
          <p style={{ fontSize: '0.86rem', marginTop: '0.2rem' }}>Try another domain keyword.</p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 300px), 1fr))',
            gap: '1rem',
          }}
        >
          {filteredAndSorted.map((site, idx) => {
            const score = Number(site.riskScore || 0);
            const risk = getRiskStyle(score);
            return (
              <div
                key={site._id || site.domain}
                onClick={() => navigate(`/history?domain=${encodeURIComponent(site.domain)}`)}
                className="pg-card pg-card-interactive"
                style={{
                  padding: '1.3rem',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem' }}>
                  <div>
                    <div style={{ fontSize: '0.73rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.2rem' }}>
                      RANK #{idx + 1}
                    </div>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      {site.domain}
                      <ArrowUpRight size={15} color="var(--text-muted)" />
                    </h3>
                  </div>

                  <span className={`pg-badge ${risk.badgeClass}`}>{risk.label}</span>
                </div>

                {/* Risk Meter */}
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '0.35rem' }}>
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>Deception Risk Score</span>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                      {score.toFixed(1)} / 100
                    </span>
                  </div>
                  <div style={{ height: '7px', borderRadius: '9999px', background: 'var(--bg-surface-muted)', overflow: 'hidden' }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, Math.max(0, score))}%` }}
                      transition={{ duration: 0.45, delay: Math.min(idx * 0.03, 0.25) }}
                      style={{
                        height: '100%',
                        borderRadius: '9999px',
                        background: risk.barColor,
                      }}
                    />
                  </div>
                </div>

                {/* Counts Footer */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '0.5rem',
                    paddingTop: '0.65rem',
                    borderTop: '1px solid var(--border-subtle)',
                    fontSize: '0.82rem',
                  }}
                >
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Total Scans: </span>
                    <strong style={{ color: 'var(--text-primary)' }}>{(site.totalScans || 0).toLocaleString()}</strong>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ color: 'var(--text-muted)' }}>Flagged: </span>
                    <strong style={{ color: 'var(--status-danger)' }}>{(site.totalDetections || 0).toLocaleString()}</strong>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
