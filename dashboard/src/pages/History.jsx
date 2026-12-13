import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Download,
  LayoutList,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
  X,
  ExternalLink,
  ShieldAlert,
  SlidersHorizontal
} from 'lucide-react';
import { getDetections } from '../api/dashboard.api';

const CATEGORIES = [
  'Confirmshaming',
  'Sneak into Basket',
  'Fake Scarcity',
  'Urgency',
  'Subscription Trap',
  'Hidden Costs',
  'Bait and Switch',
  'Fake Social Proof',
  'Nagging',
  'Preselection',
  'Obstruction',
  'Forced Action'
];

export function History() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [domainInput, setDomainInput] = useState(searchParams.get('domain') || '');
  const [appliedDomain, setAppliedDomain] = useState(searchParams.get('domain') || '');
  const [patternType, setPatternType] = useState(searchParams.get('patternType') || '');
  const [minConfidence, setMinConfidence] = useState(() => {
    const saved = localStorage.getItem('pg-default-confidence');
    return saved ? Number(saved) : 50;
  });
  const [viewMode, setViewMode] = useState('table');
  const [page, setPage] = useState(1);

  const [detections, setDetections] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    const urlDomain = searchParams.get('domain') || '';
    const urlType = searchParams.get('patternType') || '';
    setDomainInput(urlDomain);
    setAppliedDomain(urlDomain);
    setPatternType(urlType);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getDetections({
          domain: appliedDomain || undefined,
          patternType: patternType || undefined,
          page,
          limit: 15
        });
        if (!active) return;
        setDetections(res.detections || []);
        setPagination(res.pagination || { total: 0, page: 1, limit: 15, pages: 1 });
      } catch (err) {
        if (active) setError(err.friendlyMessage || 'Failed to load detection history.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [appliedDomain, patternType, page]);

  const visibleDetections = useMemo(
    () => detections.filter((d) => Math.round((d.confidence || 0) * 100) >= minConfidence),
    [detections, minConfidence]
  );

  const applyFilters = (nextDomain, nextType) => {
    setPage(1);
    const params = {};
    if (nextDomain) params.domain = nextDomain;
    if (nextType) params.patternType = nextType;
    setSearchParams(params);
  };

  const handleDomainSubmit = (e) => {
    e.preventDefault();
    setAppliedDomain(domainInput.trim());
    applyFilters(domainInput.trim(), patternType);
  };

  const handleExportCsv = () => {
    const headers = ['Website', 'Trick Type', 'Confidence (%)', 'Flagged Text', 'Page Link', 'Saved On'];
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = visibleDetections.map((d) => [
      d.websiteId?.domain || 'unknown',
      d.patternType || 'dark-pattern',
      Math.round((d.confidence || 0) * 100),
      d.snippetText || '',
      d.sourceUrl || '',
      d.createdAt ? new Date(d.createdAt).toISOString() : ''
    ]);
    const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `patternguard-detections-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
      {/* Filter & Export Studio Bar */}
      <div className="pg-card" style={{ padding: '1.1rem 1.25rem', display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <form onSubmit={handleDomainSubmit} style={{ display: 'flex', gap: '0.5rem', flex: '1 1 280px', maxWidth: '460px' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={15} style={{ position: 'absolute', left: '0.8rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={domainInput}
                onChange={(e) => setDomainInput(e.target.value)}
                placeholder="Filter by website (e.g. amazon.in)..."
                className="pg-input"
                style={{ paddingLeft: '2.3rem', paddingTop: '0.48rem', paddingBottom: '0.48rem', fontSize: '0.85rem' }}
              />
            </div>
            <button type="submit" className="pg-btn pg-btn-ink" style={{ padding: '0.48rem 0.95rem', fontSize: '0.82rem' }}>
              Filter
            </button>
          </form>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flexWrap: 'wrap' }}>
            {/* Confidence Slider */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.35rem 0.7rem',
                borderRadius: '8px',
                background: 'var(--bg-surface-muted)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <SlidersHorizontal size={13} style={{ color: 'var(--accent-primary)' }} />
              <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-secondary)', fontWeight: 600 }}>
                Min {minConfidence}%
              </span>
              <input
                type="range"
                min={50}
                max={99}
                value={minConfidence}
                onChange={(e) => setMinConfidence(Number(e.target.value))}
                style={{ width: '85px', accentColor: 'var(--accent-primary)', cursor: 'pointer' }}
                aria-label="Minimum confidence percentage"
              />
            </div>

            {/* Table / Card Switcher */}
            <div
              style={{
                display: 'inline-flex',
                padding: '0.2rem',
                borderRadius: '8px',
                background: 'var(--bg-surface-muted)',
                border: '1px solid var(--border-subtle)'
              }}
            >
              <button
                type="button"
                onClick={() => setViewMode('table')}
                style={{
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.32rem 0.55rem',
                  cursor: 'pointer',
                  background: viewMode === 'table' ? 'var(--bg-surface)' : 'transparent',
                  color: viewMode === 'table' ? 'var(--text-primary)' : 'var(--text-muted)',
                  display: 'grid',
                  placeItems: 'center'
                }}
                title="Table view"
              >
                <LayoutList size={15} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                style={{
                  border: 'none',
                  borderRadius: '6px',
                  padding: '0.32rem 0.55rem',
                  cursor: 'pointer',
                  background: viewMode === 'cards' ? 'var(--bg-surface)' : 'transparent',
                  color: viewMode === 'cards' ? 'var(--text-primary)' : 'var(--text-muted)',
                  display: 'grid',
                  placeItems: 'center'
                }}
                title="Card view"
              >
                <LayoutGrid size={15} />
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={visibleDetections.length === 0}
              className="pg-btn pg-btn-secondary"
              style={{ padding: '0.45rem 0.85rem', fontSize: '0.8rem' }}
            >
              <Download size={14} /> Download Report
            </button>
          </div>
        </div>

        {/* Category Pills */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => {
              setPatternType('');
              applyFilters(appliedDomain, '');
            }}
            className="pg-btn"
            style={{
              padding: '0.26rem 0.65rem',
              fontSize: '0.75rem',
              borderRadius: '999px',
              background: !patternType ? 'var(--accent-primary)' : 'var(--bg-surface-muted)',
              color: !patternType ? 'var(--accent-primary-contrast)' : 'var(--text-secondary)'
            }}
          >
            All Trick Types
          </button>
          {CATEGORIES.map((cat) => {
            const active = patternType === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  const next = active ? '' : cat;
                  setPatternType(next);
                  applyFilters(appliedDomain, next);
                }}
                className="pg-btn"
                style={{
                  padding: '0.26rem 0.65rem',
                  fontSize: '0.75rem',
                  borderRadius: '999px',
                  background: active ? 'var(--accent-primary)' : 'var(--bg-surface-muted)',
                  color: active ? 'var(--accent-primary-contrast)' : 'var(--text-secondary)'
                }}
              >
                {cat}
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

      {/* Results View */}
      {loading ? (
        <div className="pg-card" style={{ padding: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="pg-skeleton" style={{ height: '48px' }} />
          ))}
        </div>
      ) : visibleDetections.length === 0 ? (
        <div className="pg-card" style={{ padding: '3rem 1.5rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No alerts matched your current filter or minimum confidence level ({minConfidence}%).
        </div>
      ) : viewMode === 'table' ? (
        <div className="pg-card pg-table-wrap">
          <table className="pg-table">
            <thead>
              <tr>
                <th>Website</th>
                <th>Trick Type</th>
                <th>Flagged Text</th>
                <th>Confidence</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {visibleDetections.map((item) => {
                const confPct = Math.round((item.confidence || 0) * 100);
                return (
                  <tr
                    key={item._id}
                    onClick={() => setSelectedItem(item)}
                    style={{ cursor: 'pointer' }}
                  >
                    <td>
                      <span className="mono" style={{ fontWeight: 700, fontSize: '0.82rem' }}>
                        {item.websiteId?.domain || 'unknown'}
                      </span>
                    </td>
                    <td>
                      <span className="pg-badge pg-badge-danger">{item.patternType || 'dark-pattern'}</span>
                    </td>
                    <td style={{ maxWidth: '460px' }}>
                      <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                        {item.snippetText}
                      </div>
                    </td>
                    <td>
                      <span className="mono" style={{ fontWeight: 700, color: confPct >= 90 ? 'var(--status-danger)' : 'var(--accent-primary)' }}>
                        {confPct}%
                      </span>
                    </td>
                    <td className="mono" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '0.9rem' }}>
          {visibleDetections.map((item) => {
            const confPct = Math.round((item.confidence || 0) * 100);
            return (
              <div
                key={item._id}
                onClick={() => setSelectedItem(item)}
                className="pg-card pg-card-interactive"
                style={{ padding: '1rem 1.1rem', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="mono" style={{ fontSize: '0.79rem', fontWeight: 700 }}>
                    {item.websiteId?.domain || 'unknown'}
                  </span>
                  <span className="pg-badge pg-badge-danger">{item.patternType || 'Flagged'}</span>
                </div>
                <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.5, flex: 1 }}>
                  &ldquo;{item.snippetText}&rdquo;
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', borderTop: '1px solid var(--border-subtle)', paddingTop: '0.55rem' }}>
                  <span className="mono">Confidence: {confPct}%</span>
                  <span className="mono">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.25rem' }}>
          <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Page {pagination.page} of {pagination.pages} ({pagination.total} total records)
          </span>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="pg-btn pg-btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
            >
              <ChevronLeft size={15} /> Prev
            </button>
            <button
              type="button"
              disabled={page >= pagination.pages}
              onClick={() => setPage((p) => p + 1)}
              className="pg-btn pg-btn-secondary"
              style={{ padding: '0.4rem 0.75rem', fontSize: '0.8rem' }}
            >
              Next <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Slide-Over Detail Drawer */}
      <AnimatePresence>
        {selectedItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedItem(null)}
            style={{
              position: 'fixed',
              inset: 0,
              zIndex: 80,
              background: 'rgba(11, 12, 15, 0.55)',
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
                maxWidth: '460px',
                height: '100%',
                background: 'var(--bg-surface)',
                borderLeft: '1px solid var(--border-strong)',
                padding: '1.5rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '1.2rem'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <ShieldAlert size={18} style={{ color: 'var(--status-danger)' }} />
                  <h3 style={{ fontFamily: 'var(--font-heading)', margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                    Alert Details
                  </h3>
                </div>
                <button type="button" onClick={() => setSelectedItem(null)} className="pg-btn pg-btn-ghost" style={{ padding: '0.35rem' }}>
                  <X size={18} />
                </button>
              </div>

              <div style={{ padding: '1rem', borderRadius: '10px', background: 'var(--bg-surface-subtle)', border: '1px solid var(--border-subtle)' }}>
                <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                  FLAGGED TEXT
                </div>
                <p style={{ margin: 0, fontSize: '0.96rem', fontWeight: 600, lineHeight: 1.55, color: 'var(--text-primary)' }}>
                  &ldquo;{selectedItem.snippetText}&rdquo;
                </p>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ padding: '0.8rem', borderRadius: '9px', background: 'var(--bg-surface-muted)' }}>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Trick Type</div>
                  <div style={{ fontWeight: 700, marginTop: '0.2rem', color: 'var(--status-danger)' }}>
                    {selectedItem.patternType || 'Flagged'}
                  </div>
                </div>
                <div style={{ padding: '0.8rem', borderRadius: '9px', background: 'var(--bg-surface-muted)' }}>
                  <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>Confidence</div>
                  <div className="mono" style={{ fontWeight: 800, marginTop: '0.2rem', color: 'var(--accent-primary)' }}>
                    {Math.round((selectedItem.confidence || 0) * 100)}%
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', fontSize: '0.85rem' }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Website: </span>
                  <strong className="mono">{selectedItem.websiteId?.domain || 'unknown'}</strong>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Saved On: </span>
                  <span className="mono">
                    {selectedItem.createdAt ? new Date(selectedItem.createdAt).toLocaleString() : '-'}
                  </span>
                </div>
                {selectedItem.sourceUrl && (
                  <a
                    href={selectedItem.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="pg-btn pg-btn-secondary"
                    style={{ textDecoration: 'none', marginTop: '0.35rem', justifyContent: 'center' }}
                  >
                    Visit Page <ExternalLink size={14} />
                  </a>
                )}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
