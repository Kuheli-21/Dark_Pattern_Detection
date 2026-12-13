import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  History,
  Globe,
  UserCircle,
  Home,
  Search,
  Sun,
  Moon,
  LogOut,
  Sparkles,
  CornerDownLeft,
  ShieldAlert,
  ShieldCheck,
  Loader2,
  X
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { getWebsiteScores, scanSnippets } from '../api/dashboard.api';

export function CommandPalette({ open, onClose }) {
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  const [query, setQuery] = useState('');
  const [domains, setDomains] = useState([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const [aiError, setAiError] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActiveIndex(0);
      setAiResult(null);
      setAiError('');
      return;
    }

    const timer = setTimeout(() => inputRef.current?.focus(), 30);

    getWebsiteScores({ limit: 15, sortBy: 'riskScore', order: 'desc' })
      .then((res) => {
        if (Array.isArray(res?.websites)) {
          setDomains(res.websites);
        }
      })
      .catch(() => {
        // Silently ignore if backend unreachable; nav & actions remain usable
      });

    return () => clearTimeout(timer);
  }, [open]);

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();

    const navItems = [
      {
        id: 'nav-overview',
        group: 'Pages',
        label: 'Overview',
        hint: 'Summary',
        icon: LayoutDashboard,
        run: () => navigate('/overview')
      },
      {
        id: 'nav-history',
        group: 'Pages',
        label: 'Detection History',
        hint: 'All Alerts',
        icon: History,
        run: () => navigate('/history')
      },
      {
        id: 'nav-scores',
        group: 'Pages',
        label: 'Website Risk Scores',
        hint: 'Websites',
        icon: Globe,
        run: () => navigate('/website-scores')
      },
      {
        id: 'nav-profile',
        group: 'Pages',
        label: 'Profile',
        hint: 'Account',
        icon: UserCircle,
        run: () => navigate('/profile')
      },
      {
        id: 'nav-landing',
        group: 'Pages',
        label: 'Home & Checkout Demo',
        hint: 'Home',
        icon: Home,
        run: () => navigate('/')
      }
    ];

    const domainItems = domains.map((site) => ({
      id: `domain-${site._id || site.domain}`,
      group: 'Checked Websites',
      label: site.domain,
      hint: `Risk ${Math.round(site.riskScore || 0)}/100`,
      icon: Globe,
      badgeTone: site.riskScore >= 70 ? 'danger' : site.riskScore >= 35 ? 'warning' : 'success',
      run: () => navigate(`/history?domain=${encodeURIComponent(site.domain)}`)
    }));

    const actionItems = [
      {
        id: 'act-theme',
        group: 'Actions',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Theme',
        icon: theme === 'dark' ? Sun : Moon,
        run: () => toggleTheme()
      },
      {
        id: 'act-logout',
        group: 'Actions',
        label: 'Sign Out',
        hint: 'Session',
        icon: LogOut,
        run: async () => {
          await logout();
          navigate('/login');
        }
      }
    ];

    const all = [...navItems, ...domainItems, ...actionItems];
    const filtered = q
      ? all.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            item.group.toLowerCase().includes(q) ||
            (item.hint || '').toLowerCase().includes(q)
        )
      : all.slice(0, 11);

    if (query.trim().length >= 5) {
      filtered.push({
        id: 'ai-inline-check',
        group: 'Live Checker',
        label: `Check wording: "${query.trim().slice(0, 54)}${query.trim().length > 54 ? '…' : ''}"`,
        hint: 'Check Now',
        icon: Sparkles,
        isAiAction: true,
        run: () => handleRunAiCheck(query.trim())
      });
    }

    return filtered;
  }, [query, domains, theme, navigate, toggleTheme, logout]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleRunAiCheck = async (snippet) => {
    if (!snippet) return;
    setAiLoading(true);
    setAiError('');
    setAiResult(null);
    try {
      const data = await scanSnippets({
        url: 'https://command-palette.patternguard.local',
        domain: 'command-palette.local',
        textSnippets: [snippet]
      });
      const first = data?.results?.[0];
      if (!first) {
        setAiError('Could not check this text right now.');
      } else {
        setAiResult(first);
      }
    } catch (err) {
      setAiError(err.friendlyMessage || err.response?.data?.error || 'Checker is currently offline.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev + 1) % items.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length ? (prev - 1 + items.length) % items.length : 0));
      return;
    }
    if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      const target = items[activeIndex];
      target.run();
      if (!target.isAiAction) {
        onClose();
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14 }}
          onClick={onClose}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 100,
            background: 'rgba(11, 12, 15, 0.58)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            padding: '10vh 1rem 1rem'
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="pg-card"
            style={{
              width: '100%',
              maxWidth: '610px',
              overflow: 'hidden',
              boxShadow: 'var(--shadow-lg)',
              border: '1px solid var(--border-strong)'
            }}
          >
            {/* Input Row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.9rem 1.1rem',
                borderBottom: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface)'
              }}
            >
              <Search size={18} style={{ color: 'var(--accent-primary)', flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Jump to a page, search a website, or paste text to check..."
                style={{
                  flex: 1,
                  border: 'none',
                  outline: 'none',
                  background: 'transparent',
                  color: 'var(--text-primary)',
                  fontSize: '0.95rem',
                  fontFamily: 'var(--font-body)'
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setAiResult(null);
                    setAiError('');
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    padding: '0.2rem',
                    display: 'grid',
                    placeItems: 'center'
                  }}
                  aria-label="Clear query"
                >
                  <X size={15} />
                </button>
              )}
              <span className="pg-kbd">ESC</span>
            </div>

            {/* Results List */}
            <div
              style={{
                maxHeight: '340px',
                overflowY: 'auto',
                padding: '0.5rem',
                background: 'var(--bg-surface)'
              }}
            >
              {items.length === 0 ? (
                <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
                  No matching pages or websites. Type at least 5 characters to check text directly.
                </div>
              ) : (
                items.map((item, idx) => {
                  const Icon = item.icon;
                  const isActive = idx === activeIndex;
                  const showHeader = idx === 0 || items[idx - 1].group !== item.group;

                  return (
                    <div key={item.id}>
                      {showHeader && (
                        <div
                          className="mono"
                          style={{
                            fontSize: '0.68rem',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.07em',
                            color: 'var(--text-muted)',
                            padding: '0.45rem 0.65rem 0.25rem'
                          }}
                        >
                          {item.group}
                        </div>
                      )}
                      <button
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => {
                          item.run();
                          if (!item.isAiAction) onClose();
                        }}
                        style={{
                          width: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '0.75rem',
                          padding: '0.62rem 0.75rem',
                          borderRadius: '8px',
                          border: '1px solid',
                          borderColor: isActive ? 'var(--border-focus)' : 'transparent',
                          background: isActive ? 'var(--accent-primary-soft)' : 'transparent',
                          color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                          cursor: 'pointer',
                          textAlign: 'left',
                          fontSize: '0.88rem',
                          fontWeight: isActive ? 600 : 500,
                          transition: 'background 0.1s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0 }}>
                          <Icon
                            size={16}
                            style={{
                              color: item.isAiAction || isActive ? 'var(--accent-primary)' : 'var(--text-muted)',
                              flexShrink: 0
                            }}
                          />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {item.label}
                          </span>
                        </div>
                        <span
                          className={`mono ${item.badgeTone ? `pg-badge pg-badge-${item.badgeTone}` : ''}`}
                          style={
                            item.badgeTone
                              ? { fontSize: '0.7rem', padding: '0.14rem 0.48rem' }
                              : { fontSize: '0.72rem', color: 'var(--text-muted)', flexShrink: 0 }
                          }
                        >
                          {item.hint}
                        </span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Inline AI Result Drawer inside Palette */}
            {(aiLoading || aiResult || aiError) && (
              <div
                style={{
                  padding: '0.9rem 1.1rem',
                  borderTop: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface-subtle)'
                }}
              >
                {aiLoading && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    <Loader2 size={15} className="pg-spin" style={{ color: 'var(--accent-primary)' }} />
                    Checking text...
                  </div>
                )}
                {aiError && (
                  <div style={{ fontSize: '0.84rem', color: 'var(--status-danger)', fontWeight: 500 }}>
                    {aiError}
                  </div>
                )}
                {aiResult && !aiLoading && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                      {aiResult.isDarkPattern ? (
                        <ShieldAlert size={18} style={{ color: 'var(--status-danger)' }} />
                      ) : (
                        <ShieldCheck size={18} style={{ color: 'var(--status-success)' }} />
                      )}
                      <div>
                        <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                          {aiResult.isDarkPattern ? `Misleading Trick: ${aiResult.patternType}` : 'Fair & Clear Wording'}
                        </div>
                        <div className="mono" style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          Confidence: {Math.round((aiResult.confidence || 0) * 100)}%
                        </div>
                      </div>
                    </div>
                    <span className={`pg-badge ${aiResult.isDarkPattern ? 'pg-badge-danger' : 'pg-badge-success'}`}>
                      {aiResult.isDarkPattern ? 'FLAGGED' : 'SAFE'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Footer Shortcuts Hint */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0.55rem 1.1rem',
                borderTop: '1px solid var(--border-subtle)',
                background: 'var(--bg-surface-muted)',
                fontSize: '0.74rem',
                color: 'var(--text-muted)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span className="pg-kbd">↑</span>
                  <span className="pg-kbd">↓</span> Navigate
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span className="pg-kbd"><CornerDownLeft size={10} /></span> Select
                </span>
              </div>
              <span className="mono" style={{ fontSize: '0.7rem' }}>PatternGuard</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
