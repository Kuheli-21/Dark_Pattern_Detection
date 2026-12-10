import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ShieldAlert,
  Copy,
  Check,
  Filter,
  Clock,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { getDetections } from '../api/dashboard.api';
import { inferCategoryFromText } from '../api/client';

const CATEGORIES_LIST = [
  'Confirmshaming',
  'Sneak into Basket',
  'Fake Scarcity',
  'Subscription Trap',
  'Hidden Costs',
  'Bait and Switch',
  'Fake Social Proof',
  'Nagging',
  'Preselection',
  'Forced Action',
];

export const History = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const domainFilter = searchParams.get('domain') || '';
  const patternFilter = searchParams.get('patternType') || '';
  const page = parseInt(searchParams.get('page') || '1', 10);
  const limit = 10;

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [searchInput, setSearchInput] = useState(domainFilter);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    setSearchInput(domainFilter);
  }, [domainFilter]);

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getDetections({
        domain: domainFilter,
        patternType: patternFilter,
        page,
        limit,
      });
      const rawList = res.detections || [];
      const mapped = rawList.map((det) => {
        const snippet = det.snippetText || '';
        const category =
          det.patternType && det.patternType !== 'dark-pattern'
            ? det.patternType
            : inferCategoryFromText(snippet);
        return {
          id: det._id || det.id,
          snippet,
          domain: det.websiteId?.domain || 'unknown',
          category,
          confidence: Number(det.confidence ?? 0),
          timestamp: det.createdAt,
          url: det.sourceUrl || '#',
        };
      });
      setItems(mapped);
      setTotal(res.pagination?.total ?? mapped.length);
    } catch (err) {
      console.error('Failed to fetch detection history:', err);
      setError(
        err.friendlyMessage ||
          err.response?.data?.error?.message ||
          'Failed to load detection history from backend.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [domainFilter, patternFilter, page]);

  // Close drawer on Escape
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateFilter = (nextDomain, nextPattern, nextPage = 1) => {
    const params = {};
    if (nextDomain) params.domain = nextDomain;
    if (nextPattern) params.patternType = nextPattern;
    params.page = String(nextPage);
    setSearchParams(params);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter(searchInput.trim(), patternFilter, 1);
  };

  const handleCopy = (id, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}
    >
      {/* Search & Category Filter Card */}
      <div className="pg-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <form onSubmit={handleSearchSubmit} style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 260px', position: 'relative' }}>
            <Search
              size={16}
              style={{ position: 'absolute', left: '0.9rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search by domain (e.g., amazon.com, booking.com)..."
              className="pg-input"
              style={{ paddingLeft: '2.5rem' }}
            />
          </div>

          <button type="submit" className="pg-btn pg-btn-primary">
            Filter
          </button>

          {(domainFilter || patternFilter) && (
            <button
              type="button"
              onClick={() => {
                setSearchInput('');
                setSearchParams({ page: '1' });
              }}
              className="pg-btn pg-btn-secondary"
            >
              <X size={15} /> Reset
            </button>
          )}
        </form>

        {/* Quick Category Pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: '0.25rem' }}>
            <Filter size={13} /> Category:
          </span>

          <button
            type="button"
            onClick={() => updateFilter(domainFilter, '', 1)}
            style={{
              padding: '0.3rem 0.72rem',
              borderRadius: '9999px',
              fontSize: '0.76rem',
              fontWeight: 600,
              cursor: 'pointer',
              border: !patternFilter ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
              background: !patternFilter ? 'var(--accent-primary-soft)' : 'var(--bg-surface-muted)',
              color: !patternFilter ? 'var(--accent-primary)' : 'var(--text-secondary)',
            }}
          >
            All
          </button>

          {CATEGORIES_LIST.map((cat) => {
            const active = patternFilter.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => updateFilter(domainFilter, active ? '' : cat, 1)}
                style={{
                  padding: '0.3rem 0.72rem',
                  borderRadius: '9999px',
                  fontSize: '0.76rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  border: active ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                  background: active ? 'var(--accent-primary-soft)' : 'var(--bg-surface-muted)',
                  color: active ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  transition: 'all 0.15s ease',
                }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results List */}
      <div className="pg-card" style={{ overflow: 'hidden' }}>
        <div
          style={{
            padding: '1rem 1.25rem',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
            Showing <strong style={{ color: 'var(--text-primary)' }}>{items.length}</strong> of{' '}
            <strong style={{ color: 'var(--text-primary)' }}>{total}</strong> detections
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Click any row to open the full inspection drawer
          </div>
        </div>

        {loading ? (
          <div style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="pg-skeleton" style={{ height: '64px', width: '100%' }} />
            ))}
          </div>
        ) : error ? (
          <div style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--status-danger)' }}>
            <AlertTriangle size={34} style={{ marginBottom: '0.65rem' }} />
            <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>{error}</div>
            <button type="button" onClick={fetchHistory} className="pg-btn pg-btn-secondary" style={{ fontSize: '0.84rem' }}>
              <RefreshCw size={14} /> Retry
            </button>
          </div>
        ) : items.length === 0 ? (
          <div style={{ padding: '3.5rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
            <ShieldAlert size={36} style={{ marginBottom: '0.75rem', opacity: 0.45 }} />
            <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
              No matching detections found
            </div>
            <p style={{ fontSize: '0.88rem' }}>Try clearing your domain or category filters.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {items.map((item, idx) => {
              const confPct = Math.round(item.confidence * 100);
              return (
                <div
                  key={item.id || idx}
                  onClick={() => setSelectedItem(item)}
                  className="pg-history-row"
                  style={{
                    padding: '1rem 1.25rem',
                    borderBottom: idx < items.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                    cursor: 'pointer',
                    transition: 'background-color 0.15s ease',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'var(--bg-surface-muted)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {item.domain}
                    </div>
                    {item.timestamp && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>
                        <Clock size={11} />
                        {new Date(item.timestamp).toLocaleDateString()}
                      </div>
                    )}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <p
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--text-primary)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      "{item.snippet}"
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <span className="pg-badge pg-badge-danger">{item.category}</span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        color: 'var(--text-secondary)',
                        minWidth: '40px',
                        textAlign: 'right',
                      }}
                    >
                      {confPct}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div
            style={{
              padding: '0.9rem 1.25rem',
              borderTop: '1px solid var(--border-subtle)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
              Page {page} of {totalPages}
            </span>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => updateFilter(domainFilter, patternFilter, page - 1)}
                className="pg-btn pg-btn-secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}
              >
                <ChevronLeft size={15} /> Prev
              </button>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => updateFilter(domainFilter, patternFilter, page + 1)}
                className="pg-btn pg-btn-secondary"
                style={{ padding: '0.4rem 0.75rem', fontSize: '0.82rem' }}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Slide-Over Inspection Drawer */}
      <AnimatePresence>
        {selectedItem && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedItem(null)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.45)',
                backdropFilter: 'blur(4px)',
                zIndex: 70,
              }}
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              style={{
                position: 'fixed',
                top: 0,
                right: 0,
                bottom: 0,
                width: '100%',
                maxWidth: '460px',
                background: 'var(--bg-surface)',
                borderLeft: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-lg)',
                padding: '1.5rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
                overflowY: 'auto',
                zIndex: 80,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <span className="pg-badge pg-badge-danger">{selectedItem.category}</span>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, marginTop: '0.5rem' }}>
                    {selectedItem.domain}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  aria-label="Close drawer"
                  className="pg-btn pg-btn-secondary"
                  style={{ padding: '0.45rem' }}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Flagged Snippet Box */}
              <div
                style={{
                  padding: '1.1rem',
                  borderRadius: '12px',
                  background: 'var(--status-danger-bg)',
                  border: '1px solid var(--status-danger-border)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--status-danger)' }}>
                    Flagged UI Copy
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(selectedItem.id, selectedItem.snippet)}
                    className="pg-btn pg-btn-ghost"
                    style={{ padding: '0.25rem 0.55rem', fontSize: '0.75rem' }}
                  >
                    {copiedId === selectedItem.id ? (
                      <>
                        <Check size={13} color="var(--status-success)" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={13} /> Copy
                      </>
                    )}
                  </button>
                </div>
                <p style={{ fontSize: '0.96rem', fontWeight: 500, lineHeight: 1.55, color: 'var(--text-primary)' }}>
                  "{selectedItem.snippet}"
                </p>
              </div>

              {/* Confidence Gauge */}
              <div className="pg-card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', marginBottom: '0.45rem' }}>
                  <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>AI Classification Confidence</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>
                    {(selectedItem.confidence * 100).toFixed(1)}%
                  </span>
                </div>
                <div style={{ height: '8px', borderRadius: '9999px', background: 'var(--bg-surface-muted)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${Math.round(selectedItem.confidence * 100)}%`,
                      height: '100%',
                      borderRadius: '9999px',
                      background: 'var(--status-danger)',
                    }}
                  />
                </div>
              </div>

              {/* Metadata */}
              <div className="pg-card" style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Detected At</div>
                  <div style={{ fontSize: '0.88rem', marginTop: '0.15rem' }}>
                    {selectedItem.timestamp ? new Date(selectedItem.timestamp).toLocaleString() : 'Unknown'}
                  </div>
                </div>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Source URL</div>
                  <a
                    href={selectedItem.url}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      fontSize: '0.84rem',
                      color: 'var(--accent-primary)',
                      wordBreak: 'break-all',
                      marginTop: '0.15rem',
                    }}
                  >
                    {selectedItem.url} <ExternalLink size={13} style={{ flexShrink: 0 }} />
                  </a>
                </div>
              </div>

              {/* Quick Actions */}
              <div style={{ marginTop: 'auto', display: 'flex', gap: '0.65rem' }}>
                <button
                  type="button"
                  onClick={() => {
                    updateFilter(selectedItem.domain, '', 1);
                    setSelectedItem(null);
                  }}
                  className="pg-btn pg-btn-primary"
                  style={{ flex: 1 }}
                >
                  Filter by {selectedItem.domain}
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
