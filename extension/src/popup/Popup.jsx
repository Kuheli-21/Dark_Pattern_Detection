import { useEffect, useMemo, useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Sun,
  Moon,
  Globe,
  CheckCircle2,
  Copy,
  Check,
  UserCheck,
  LogIn,
  LogOut
} from 'lucide-react';
import './Popup.css';
import { isSystemOrLocalUrl, isNonEcommerceHost, isKnownEcommerceUrl } from '../utils/ecommerce';

const DASHBOARD_URL = 'https://dark-pattern-detection-livid.vercel.app/overview';

function getPageKey(url) {
  if (!url) return '';
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`;
  } catch {
    return url;
  }
}

function isExcludedUrl(url) {
  return isSystemOrLocalUrl(url) || isNonEcommerceHost(url);
}

function getRiskClass(score) {
  if (score >= 70) return 'high';
  if (score >= 35) return 'medium';
  return 'low';
}

export default function Popup() {
  const [theme, setTheme] = useState('light');
  const [enabled, setEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState(null);
  const [tabScan, setTabScan] = useState(null);
  const [scanning, setScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [copiedIdx, setCopiedIdx] = useState(-1);
  const [nonEcommerceTab, setNonEcommerceTab] = useState(false);
  const [authState, setAuthState] = useState(null);
  const [showAuthForm, setShowAuthForm] = useState(false);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-ext-theme', theme);
  }, [theme]);

  const isExcludedTab = useMemo(
    () => nonEcommerceTab || isExcludedUrl(activeTab?.url),
    [nonEcommerceTab, activeTab?.url]
  );

  const checkTabEcommerceSupport = async (tab) => {
    if (!tab?.id || isExcludedUrl(tab.url)) {
      setNonEcommerceTab(true);
      return false;
    }
    if (isKnownEcommerceUrl(tab.url)) {
      setNonEcommerceTab(false);
      return true;
    }
    try {
      const checkRes = await chrome.tabs.sendMessage(tab.id, { action: 'CHECK_ECOMMERCE' });
      const supported = Boolean(checkRes?.ecommerce);
      setNonEcommerceTab(!supported);
      return supported;
    } catch {
      // Fall back safely until Re-scan injects content script & verifies DOM
      setNonEcommerceTab(false);
      return true;
    }
  };

  const loadState = async () => {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      setActiveTab(tab || null);

      const storage = await chrome.storage.local.get(['extTheme', 'scannerEnabled', 'scansByTab', 'pgAuth']);
      if (storage.extTheme === 'dark' || storage.extTheme === 'light') {
        setTheme(storage.extTheme);
      }
      if (typeof storage.scannerEnabled === 'boolean') {
        setEnabled(storage.scannerEnabled);
      }
      setAuthState(storage.pgAuth?.user ? storage.pgAuth : null);

      if (tab?.id) {
        const supported = await checkTabEcommerceSupport(tab);
        if (!supported) {
          setTabScan(null);
          setErrorMsg('');
          chrome.runtime.sendMessage({ action: 'CLEAR_TAB_CACHE', tabId: tab.id }).catch(() => {});
          chrome.tabs.sendMessage(tab.id, { action: 'CLEAR_OVERLAYS' }).catch(() => {});
          return;
        }

        const stored = storage.scansByTab?.[tab.id];
        if (stored && getPageKey(stored.url) === getPageKey(tab.url)) {
          setTabScan(stored);
          if (stored.error) setErrorMsg(stored.error);
        } else {
          setTabScan(null);
        }
      }
    } catch (err) {
      setErrorMsg(err?.message || 'Unable to inspect active browser tab.');
    }
  };

  useEffect(() => {
    loadState();

    const onChanged = (changes, area) => {
      if (area !== 'local') return;
      if (changes.scannerEnabled) {
        setEnabled(Boolean(changes.scannerEnabled.newValue));
      }
      if (changes.pgAuth) {
        setAuthState(changes.pgAuth.newValue?.user ? changes.pgAuth.newValue : null);
      }
      if (changes.scansByTab && activeTab?.id) {
        if (isExcludedUrl(activeTab.url)) {
          setTabScan(null);
          return;
        }
        const updated = changes.scansByTab.newValue?.[activeTab.id];
        if (updated && getPageKey(updated.url) === getPageKey(activeTab.url)) {
          setTabScan(updated);
          setErrorMsg(updated.error || '');
        } else if (!updated) {
          setTabScan(null);
        }
      }
    };

    chrome.storage.onChanged.addListener(onChanged);
    return () => chrome.storage.onChanged.removeListener(onChanged);
  }, [activeTab?.id, activeTab?.url]);

  const toggleTheme = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    await chrome.storage.local.set({ extTheme: next });
  };

  const toggleScanner = async () => {
    const next = !enabled;
    setEnabled(next);
    await chrome.storage.local.set({ scannerEnabled: next });
    if (activeTab?.id) {
      if (!next || isExcludedTab) {
        chrome.tabs.sendMessage(activeTab.id, { action: 'CLEAR_OVERLAYS' }).catch(() => {});
      } else {
        await handleRescan();
      }
    }
  };

  const extractSnippetsWithFallback = async (tabId) => {
    try {
      return await chrome.tabs.sendMessage(tabId, { action: 'EXTRACT_SNIPPETS' });
    } catch {
      // Content script might not be attached yet (tab opened prior to extension reload)
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content-script.js']
      });
      return await chrome.tabs.sendMessage(tabId, { action: 'EXTRACT_SNIPPETS' });
    }
  };

  const handleRescan = async () => {
    if (!activeTab?.id) return;
    if (isExcludedUrl(activeTab.url)) {
      setTabScan(null);
      setErrorMsg('');
      chrome.runtime.sendMessage({ action: 'CLEAR_TAB_CACHE', tabId: activeTab.id }).catch(() => {});
      chrome.tabs.sendMessage(activeTab.id, { action: 'CLEAR_OVERLAYS' }).catch(() => {});
      return;
    }

    setScanning(true);
    setErrorMsg('');
    setSelectedCategory('ALL');

    try {
      const extractRes = await extractSnippetsWithFallback(activeTab.id);
      if (extractRes?.excluded || extractRes?.nonEcommerce) {
        setNonEcommerceTab(true);
        setTabScan(null);
        setScanning(false);
        return;
      }

      const snippets = extractRes?.textSnippets || extractRes?.snippets || [];
      const extractedOk = extractRes?.success ?? extractRes?.ok ?? snippets.length > 0;

      if (!extractedOk || !Array.isArray(snippets) || snippets.length === 0) {
        setErrorMsg('No checkable text was found on this page.');
        setScanning(false);
        return;
      }

      const scanRes = await chrome.runtime.sendMessage({
        action: 'SCAN_TEXT',
        tabId: activeTab.id,
        url: extractRes.url || activeTab.url,
        domain: extractRes.domain,
        textSnippets: snippets,
        incremental: false
      });

      const ok = scanRes?.success ?? scanRes?.ok;
      const record = scanRes?.data || scanRes;

      if (!ok || !record) {
        setErrorMsg(scanRes?.error || 'Could not scan right now. Please make sure PatternGuard is running.');
      } else {
        setTabScan(record);
        setErrorMsg('');
        if (enabled && Array.isArray(record.results)) {
          chrome.tabs
            .sendMessage(activeTab.id, { action: 'APPLY_SCAN_RESULTS', results: record.results })
            .catch(() => {});
        }
      }
    } catch {
      setErrorMsg('Unable to scan this tab. Try refreshing the webpage first.');
    } finally {
      setScanning(false);
    }
  };

  const flaggedResults = useMemo(
    () => (tabScan?.results || []).filter((r) => r.isDarkPattern),
    [tabScan]
  );

  const categories = useMemo(() => {
    const set = new Set();
    flaggedResults.forEach((r) => {
      if (r.patternType && r.patternType !== 'dark-pattern') {
        set.add(r.patternType);
      } else {
        set.add('Flagged Pattern');
      }
    });
    return Array.from(set);
  }, [flaggedResults]);

  const visibleFlagged = useMemo(() => {
    if (selectedCategory === 'ALL') return flaggedResults;
    return flaggedResults.filter((r) => {
      const cat = r.patternType && r.patternType !== 'dark-pattern' ? r.patternType : 'Flagged Pattern';
      return cat === selectedCategory;
    });
  }, [flaggedResults, selectedCategory]);

  const domainName = (() => {
    if (tabScan?.domain) return tabScan.domain;
    try {
      return activeTab?.url ? new URL(activeTab.url).hostname : 'No active domain';
    } catch {
      return 'Browser Tab';
    }
  })();

  const riskScore = Math.round(tabScan?.websiteRiskScore ?? 0);
  const riskLevel = getRiskClass(riskScore);
  const scannedCount = tabScan?.scannedCount ?? 0;
  const flaggedCount = tabScan?.flaggedCount ?? flaggedResults.length;

  const handleCopy = async (idx, text) => {
    try {
      await navigator.clipboard.writeText(text || '');
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(-1), 1300);
    } catch {
      // ignore
    }
  };

  const handlePopupLogin = async (e) => {
    e.preventDefault();
    if (!loginEmail.trim() || !loginPassword) return;
    setAuthBusy(true);
    setAuthError('');
    try {
      const res = await chrome.runtime.sendMessage({
        action: 'EXT_LOGIN',
        email: loginEmail.trim(),
        password: loginPassword,
      });
      if (!res?.success || !res?.auth) {
        setAuthError(res?.error || 'Invalid email or password.');
      } else {
        setAuthState(res.auth);
        setShowAuthForm(false);
        setLoginPassword('');
      }
    } catch {
      setAuthError('Could not connect to PatternGuard backend.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePopupLogout = async () => {
    await chrome.runtime.sendMessage({ action: 'EXT_LOGOUT' }).catch(() => {});
    setAuthState(null);
    setShowAuthForm(false);
  };

  return (
    <div className="ext-root">
      {/* Header */}
      <header className="ext-header">
        <div className="ext-brand">
          <div className="ext-logo-box">
            <ShieldAlert size={17} strokeWidth={2.2} />
          </div>
          <div>
            <div className="ext-title">PatternGuard</div>
            <div className="ext-mono ext-subtitle">
              {enabled ? 'PROTECTION ON' : 'PROTECTION PAUSED'}
            </div>
          </div>
        </div>

        <div className="ext-controls">
          <button
            type="button"
            className="ext-icon-btn"
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light mode' : 'Switch to Dark mode'}
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button
            type="button"
            className={`ext-switch ${enabled ? 'active' : ''}`}
            onClick={toggleScanner}
            title={enabled ? 'Pause live overlays' : 'Enable live overlays'}
            aria-label="Toggle live protection"
          >
            <span className="ext-switch-knob" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="ext-body">
        {/* Account Sync Status */}
        <section className="ext-auth-bar">
          {authState?.user ? (
            <div className="ext-auth-row">
              <div className="ext-auth-user">
                <UserCheck size={13} style={{ color: 'var(--ext-success)', flexShrink: 0 }} />
                <span className="ext-auth-name" title={authState.user.email}>
                  {authState.user.name || authState.user.email}
                </span>
                <span className="ext-auth-pill">SYNCED</span>
              </div>
              <button
                type="button"
                className="ext-auth-link"
                onClick={handlePopupLogout}
                title="Disconnect account from extension"
              >
                <LogOut size={11} />
                Sign out
              </button>
            </div>
          ) : (
            <div>
              <div className="ext-auth-row">
                <span className="ext-auth-hint">Sign in to save scans to your account</span>
                <button
                  type="button"
                  className="ext-auth-link"
                  onClick={() => {
                    setShowAuthForm((v) => !v);
                    setAuthError('');
                  }}
                >
                  <LogIn size={11} />
                  {showAuthForm ? 'Cancel' : 'Sign in'}
                </button>
              </div>
              {showAuthForm && (
                <form onSubmit={handlePopupLogin} className="ext-auth-form">
                  <input
                    type="email"
                    className="ext-input"
                    placeholder="Email address"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                  />
                  <input
                    type="password"
                    className="ext-input"
                    placeholder="Password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  {authError && <div className="ext-auth-err">{authError}</div>}
                  <button type="submit" disabled={authBusy} className="ext-btn ext-btn-ink" style={{ width: '100%' }}>
                    {authBusy ? 'Signing in...' : 'Connect Account'}
                  </button>
                </form>
              )}
            </div>
          )}
        </section>

        {/* Domain & Risk Summary Card */}
        <section className="ext-card">
          <div className="ext-domain-row">
            <div className="ext-domain-name">
              <Globe size={14} style={{ color: 'var(--ext-accent)', flexShrink: 0 }} />
              <span className="ext-mono">{domainName}</span>
            </div>
            <span className={`ext-risk-pill ${tabScan ? riskLevel : 'low'}`}>
              {tabScan ? `RISK ${riskScore}/100` : 'READY'}
            </span>
          </div>

          <div className="ext-meter-track">
            <div
              className="ext-meter-fill"
              style={{
                width: tabScan ? `${Math.max(4, Math.min(100, riskScore))}%` : '0%',
                background:
                  riskLevel === 'high'
                    ? 'var(--ext-danger)'
                    : riskLevel === 'medium'
                    ? 'var(--ext-warning)'
                    : 'var(--ext-success)'
              }}
            />
          </div>

          <div className="ext-meta-line ext-mono">
            <span>{scannedCount} items checked</span>
            <span>{flaggedCount} alerts on page</span>
          </div>
        </section>

        {errorMsg && <div className="ext-error">{errorMsg}</div>}

        {/* Interactive Category Chips */}
        {categories.length > 0 && (
          <div className="ext-chips">
            <button
              type="button"
              className={`ext-chip ${selectedCategory === 'ALL' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('ALL')}
            >
              All ({flaggedResults.length})
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`ext-chip ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Flagged Items List */}
        {isExcludedTab ? (
          <div className="ext-empty">
            <ShieldCheck size={20} style={{ color: 'var(--ext-accent)', marginBottom: '5px' }} />
            <div style={{ fontWeight: 600, color: 'var(--ext-text)', marginBottom: '2px' }}>
              E-commerce protection only
            </div>
            <div>PatternGuard pauses automatically on non-shopping and system pages.</div>
          </div>
        ) : !tabScan ? (
          <div className="ext-empty">
            This page has not been scanned yet. Click <strong>Re-scan Page</strong> below to check for tricky wording.
          </div>
        ) : errorMsg && flaggedResults.length === 0 ? null : visibleFlagged.length === 0 ? (
          <div className="ext-empty" style={{ borderStyle: 'solid', borderColor: 'var(--ext-success-border)' }}>
            <CheckCircle2 size={20} style={{ color: 'var(--ext-success)', marginBottom: '5px' }} />
            <div style={{ fontWeight: 600, color: 'var(--ext-text)', marginBottom: '2px' }}>
              No misleading tricks found
            </div>
            <div>Checked {scannedCount} items on this page — everything looks fair.</div>
          </div>
        ) : (
          <div className="ext-list">
            {visibleFlagged.map((item, idx) => {
              const cat = item.patternType && item.patternType !== 'dark-pattern' ? item.patternType : 'Flagged Pattern';
              const conf = Math.round((item.confidence || 0) * 100);
              return (
                <div key={`${cat}-${idx}`} className="ext-item">
                  <div className="ext-item-top">
                    <span className="ext-cat-tag">{cat}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span className="ext-conf-tag">{conf}%</span>
                      <button
                        type="button"
                        onClick={() => handleCopy(idx, item.snippet)}
                        style={{
                          border: 'none',
                          background: 'transparent',
                          color: 'var(--ext-text-muted)',
                          cursor: 'pointer',
                          padding: 0,
                          display: 'grid',
                          placeItems: 'center'
                        }}
                        title="Copy flagged text"
                      >
                        {copiedIdx === idx ? <Check size={12} style={{ color: 'var(--ext-success)' }} /> : <Copy size={12} />}
                      </button>
                    </div>
                  </div>
                  <div className="ext-snippet">&ldquo;{item.snippet}&rdquo;</div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer Actions */}
      <footer className="ext-footer">
        <button
          type="button"
          onClick={handleRescan}
          disabled={scanning || isExcludedTab}
          className="ext-btn ext-btn-secondary"
        >
          <RefreshCw size={13} className={scanning ? 'ext-spin' : ''} />
          {scanning ? 'Scanning...' : 'Re-scan Page'}
        </button>

        <button
          type="button"
          onClick={() => chrome.tabs.create({ url: DASHBOARD_URL })}
          className="ext-btn ext-btn-ink"
        >
          <ShieldCheck size={13} style={{ color: '#f59e0b' }} />
          Dashboard <ExternalLink size={12} />
        </button>
      </footer>
    </div>
  );
}
