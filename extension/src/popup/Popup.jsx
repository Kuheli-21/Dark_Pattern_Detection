import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Shield,
  ShieldAlert,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  AlertTriangle,
  Sun,
  Moon,
  Copy,
  Check,
  PauseCircle,
  Globe,
} from 'lucide-react';

const DASHBOARD_URL = 'http://localhost:5173/overview';

const getHostnameFromUrl = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

const isRestrictedBrowserPage = (url = '') => {
  return (
    !url ||
    url.startsWith('chrome://') ||
    url.startsWith('edge://') ||
    url.startsWith('about:') ||
    url.startsWith('chrome-extension://') ||
    url.startsWith('moz-extension://') ||
    url.includes('localhost:5173') ||
    url.includes('127.0.0.1:5173')
  );
};

export default function Popup() {
  const [theme, setTheme] = useState('light');
  const [scannerEnabled, setScannerEnabled] = useState(true);
  const [activeTab, setActiveTab] = useState(null);
  const [scanData, setScanData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rescanning, setRescanning] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState(null);
  const autoScannedTabRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-ext-theme', theme);
  }, [theme]);

  const runDirectTabScan = useCallback((tab) => {
    if (!tab?.id || isRestrictedBrowserPage(tab.url)) return;
    setRescanning(true);

    const tabId = tab.id;
    const extractAndScan = () => {
      chrome.tabs.sendMessage(tabId, { action: 'EXTRACT_SNIPPETS' }, (extractRes) => {
        if (chrome.runtime.lastError || !extractRes?.success) {
          // Content script wasn't injected yet on this tab — inject it and retry
          if (chrome.scripting) {
            chrome.scripting.executeScript(
              { target: { tabId }, files: ['content-script.js'] },
              () => {
                if (chrome.runtime.lastError) {
                  setRescanning(false);
                  return;
                }
                setTimeout(() => {
                  chrome.tabs.sendMessage(tabId, { action: 'EXTRACT_SNIPPETS' }, (retryRes) => {
                    if (chrome.runtime.lastError || !retryRes?.success) {
                      setRescanning(false);
                      return;
                    }
                    dispatchScanToBackground(tabId, retryRes);
                  });
                }, 150);
              }
            );
          } else {
            setRescanning(false);
          }
          return;
        }
        dispatchScanToBackground(tabId, extractRes);
      });
    };

    const dispatchScanToBackground = (id, extractRes) => {
      chrome.runtime.sendMessage(
        {
          action: 'SCAN_TEXT',
          tabId: id,
          url: extractRes.url || tab.url,
          domain: extractRes.domain || getHostnameFromUrl(tab.url),
          textSnippets: extractRes.textSnippets || [],
          incremental: false,
        },
        (scanRes) => {
          if (scanRes?.success && scanRes.data) {
            setScanData(scanRes.data);
            chrome.tabs.sendMessage(
              id,
              { action: 'APPLY_SCAN_RESULTS', results: scanRes.data.results },
              () => {
                void chrome.runtime.lastError;
              }
            );
          } else if (scanRes?.error) {
            setScanData({
              tabId: id,
              url: extractRes.url || tab.url,
              domain: extractRes.domain || getHostnameFromUrl(tab.url),
              results: [],
              error: scanRes.error,
              timestamp: Date.now(),
            });
          }
          setRescanning(false);
        }
      );
    };

    extractAndScan();
  }, []);

  const loadActiveTabState = useCallback(() => {
    if (typeof chrome === 'undefined' || !chrome.tabs || !chrome.storage) {
      setLoading(false);
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const tab = tabs?.[0] || null;
      setActiveTab(tab);

      chrome.storage.local.get(['scansByTab', 'scannerEnabled', 'extTheme'], (res) => {
        if (res.extTheme === 'dark' || res.extTheme === 'light') {
          setTheme(res.extTheme);
        }
        const isEnabled = res.scannerEnabled !== undefined ? res.scannerEnabled : true;
        setScannerEnabled(isEnabled);

        const tabId = tab?.id;
        const tabScan = tabId && res.scansByTab ? res.scansByTab[tabId] : null;
        const currentDomain = getHostnameFromUrl(tab?.url);

        if (tabScan && tab?.url && (tabScan.url === tab.url || tabScan.domain === currentDomain)) {
          setScanData(tabScan);
          setLoading(false);
        } else {
          setScanData(null);
          setLoading(false);
          // Auto-scan the active tab if it hasn't been scanned yet and scanner is enabled
          if (tabId && isEnabled && !isRestrictedBrowserPage(tab?.url) && autoScannedTabRef.current !== tabId) {
            autoScannedTabRef.current = tabId;
            runDirectTabScan(tab);
          }
        }
      });
    });
  }, [runDirectTabScan]);

  useEffect(() => {
    loadActiveTabState();

    if (typeof chrome !== 'undefined' && chrome.storage?.onChanged) {
      const onStorageChange = (changes, area) => {
        if (area === 'local' && changes.scansByTab) {
          loadActiveTabState();
        }
      };
      chrome.storage.onChanged.addListener(onStorageChange);
      return () => chrome.storage.onChanged.removeListener(onStorageChange);
    }
  }, [loadActiveTabState]);

  const toggleTheme = () => {
    const next = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ extTheme: next });
    }
  };

  const handleToggleScanner = (checked) => {
    setScannerEnabled(checked);
    if (typeof chrome !== 'undefined' && chrome.storage?.local) {
      chrome.storage.local.set({ scannerEnabled: checked });
      if (activeTab?.id) {
        if (!checked) {
          chrome.action?.setBadgeText({ text: 'OFF', tabId: activeTab.id });
          chrome.action?.setBadgeBackgroundColor({ color: '#64748b', tabId: activeTab.id });
          chrome.tabs.sendMessage(activeTab.id, { action: 'CLEAR_OVERLAYS' }, () => {
            void chrome.runtime.lastError;
          });
        } else {
          runDirectTabScan(activeTab);
        }
      }
    }
  };

  const handleRescan = () => {
    if (activeTab) {
      runDirectTabScan(activeTab);
    }
  };

  const openDashboard = () => {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: DASHBOARD_URL });
    } else {
      window.open(DASHBOARD_URL, '_blank');
    }
  };

  const handleCopySnippet = (idx, text) => {
    navigator.clipboard?.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1400);
  };

  const activeUrl = activeTab?.url || '';
  const restricted = isRestrictedBrowserPage(activeUrl);
  const displayDomain = getHostnameFromUrl(activeUrl) || scanData?.domain || 'Active Tab';

  const flaggedItems = (scanData?.results || []).filter((r) => r.isDarkPattern);
  const hasError = Boolean(scanData?.error);
  const riskScore = Number(scanData?.websiteRiskScore ?? 0);

  const getRiskMeta = (score) => {
    if (score >= 75) return { label: 'Critical Risk', color: 'var(--ext-danger)', bg: 'var(--ext-danger-bg)', border: 'var(--ext-danger-border)' };
    if (score >= 45) return { label: 'Moderate Risk', color: 'var(--ext-warning)', bg: 'var(--ext-warning-bg)', border: 'var(--ext-warning-border)' };
    return { label: 'Low Risk', color: 'var(--ext-success)', bg: 'var(--ext-success-bg)', border: 'var(--ext-success-border)' };
  };
  const riskMeta = getRiskMeta(riskScore);

  return (
    <div className="ext-root">
      {/* Header */}
      <header className="ext-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '9px',
              background: 'var(--ext-gradient)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              flexShrink: 0,
            }}
          >
            <Shield size={17} />
          </div>
          <div>
            <div style={{ fontFamily: 'Plus Jakarta Sans, sans-serif', fontWeight: 800, fontSize: '0.94rem', lineHeight: 1.15 }}>
              PatternGuard
            </div>
            <div style={{ fontSize: '0.68rem', color: 'var(--ext-text-muted)', fontWeight: 500 }}>
              {scannerEnabled ? 'Live Page Protection On' : 'Scanner Paused'}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
          <button
            type="button"
            onClick={toggleTheme}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            className="ext-btn ext-btn-secondary"
            style={{ padding: '0.38rem', borderRadius: '8px' }}
          >
            {theme === 'dark' ? <Sun size={15} color="#fbbf24" /> : <Moon size={15} color="#4f46e5" />}
          </button>

          <label className="ext-switch" title={scannerEnabled ? 'Disable page scanner' : 'Enable page scanner'}>
            <input
              type="checkbox"
              checked={scannerEnabled}
              onChange={(e) => handleToggleScanner(e.target.checked)}
            />
            <span className="ext-slider" />
          </label>
        </div>
      </header>

      {/* Body */}
      <main className="ext-body">
        {/* Domain & Score Card */}
        <div className="ext-card">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.75rem' }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: '0.66rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--ext-text-muted)' }}>
                Current Tab
              </div>
              <div
                style={{
                  fontFamily: 'Plus Jakarta Sans, sans-serif',
                  fontWeight: 700,
                  fontSize: '0.98rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  marginTop: '0.12rem',
                }}
              >
                <Globe size={14} color="var(--ext-accent)" style={{ flexShrink: 0 }} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayDomain}</span>
              </div>
            </div>

            {!restricted && scanData && !hasError && !rescanning && (
              <span
                className="ext-badge"
                style={{
                  color: riskMeta.color,
                  background: riskMeta.bg,
                  borderColor: riskMeta.border,
                  flexShrink: 0,
                }}
              >
                {riskMeta.label}
              </span>
            )}
          </div>

          {restricted ? (
            <div style={{ fontSize: '0.78rem', color: 'var(--ext-text-muted)', padding: '0.4rem 0' }}>
              System pages and the PatternGuard dashboard are excluded from DOM scanning. Open any website to scan.
            </div>
          ) : !scannerEnabled ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', color: 'var(--ext-text-muted)' }}>
              <PauseCircle size={15} /> Turn on the toggle above to scan this page.
            </div>
          ) : rescanning ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8rem', color: 'var(--ext-accent)', fontWeight: 600 }}>
              <RefreshCw size={15} style={{ animation: 'spin 0.9s linear infinite' }} />
              Scanning DOM elements with AI model...
            </div>
          ) : hasError ? (
            <div
              style={{
                padding: '0.65rem 0.75rem',
                borderRadius: '9px',
                background: 'var(--ext-warning-bg)',
                border: '1px solid var(--ext-warning-border)',
                color: 'var(--ext-warning)',
                fontSize: '0.78rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.45rem',
              }}
            >
              <AlertTriangle size={15} style={{ flexShrink: 0, marginTop: '1px' }} />
              <span>{scanData.error}</span>
            </div>
          ) : scanData ? (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', marginBottom: '0.35rem' }}>
                <span style={{ color: 'var(--ext-text-secondary)', fontWeight: 500 }}>Domain Risk Score</span>
                <span style={{ fontFamily: 'JetBrains Mono, monospace', fontWeight: 700, color: riskMeta.color }}>
                  {riskScore.toFixed(1)} / 100
                </span>
              </div>
              <div style={{ height: '6px', borderRadius: '9999px', background: 'var(--ext-surface-muted)', overflow: 'hidden', marginBottom: '0.65rem' }}>
                <div
                  style={{
                    width: `${Math.min(100, Math.max(0, riskScore))}%`,
                    height: '100%',
                    borderRadius: '9999px',
                    background: riskMeta.color,
                    transition: 'width 0.35s ease',
                  }}
                />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--ext-text-muted)' }}>
                <span>Snippets checked: <strong style={{ color: 'var(--ext-text)' }}>{scanData.scannedCount ?? 0}</strong></span>
                <span>Site total detections: <strong style={{ color: 'var(--ext-text)' }}>{scanData.totalDetections ?? flaggedItems.length}</strong></span>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '0.78rem', color: 'var(--ext-text-muted)' }}>
              {loading ? 'Checking current tab...' : 'Click Re-scan Page below to analyze this page.'}
            </div>
          )}
        </div>

        {/* Flagged Results Section */}
        {!restricted && scannerEnabled && !hasError && !rescanning && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ext-text)', display: 'flex', alignItems: 'center', gap: '0.38rem' }}>
                <ShieldAlert size={15} color={flaggedItems.length > 0 ? 'var(--ext-danger)' : 'var(--ext-success)'} />
                Flagged on This Page ({flaggedItems.length})
              </span>
              {scanData?.timestamp && (
                <span style={{ fontSize: '0.69rem', color: 'var(--ext-text-muted)' }}>
                  {new Date(scanData.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>

            {flaggedItems.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {flaggedItems.map((item, idx) => (
                  <div
                    key={idx}
                    className="ext-card"
                    style={{
                      padding: '0.7rem 0.8rem',
                      borderLeft: '3px solid var(--ext-danger)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.4rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                      <span
                        className="ext-badge"
                        style={{
                          background: 'var(--ext-danger-bg)',
                          color: 'var(--ext-danger)',
                          borderColor: 'var(--ext-danger-border)',
                        }}
                      >
                        {item.patternType || 'Dark Pattern'}
                      </span>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span style={{ fontSize: '0.7rem', fontFamily: 'JetBrains Mono, monospace', fontWeight: 600, color: 'var(--ext-text-secondary)' }}>
                          {Math.round((item.confidence || 0) * 100)}%
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySnippet(idx, item.snippet)}
                          title="Copy flagged snippet"
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: 'var(--ext-text-muted)',
                            display: 'inline-flex',
                            padding: '2px',
                          }}
                        >
                          {copiedIdx === idx ? <Check size={13} color="var(--ext-success)" /> : <Copy size={13} />}
                        </button>
                      </div>
                    </div>

                    <p style={{ fontSize: '0.78rem', lineHeight: 1.4, color: 'var(--ext-text)' }}>
                      "{item.snippet}"
                    </p>
                  </div>
                ))}
              </div>
            ) : scanData ? (
              <div
                style={{
                  padding: '1.25rem 1rem',
                  borderRadius: '12px',
                  background: 'var(--ext-success-bg)',
                  border: '1px solid var(--ext-success-border)',
                  color: 'var(--ext-success)',
                  textAlign: 'center',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                }}
              >
                <CheckCircle2 size={22} />
                <span>Clean Page</span>
                <span style={{ fontSize: '0.74rem', fontWeight: 400, color: 'var(--ext-text-secondary)' }}>
                  No manipulative dark patterns detected on this page.
                </span>
              </div>
            ) : null}
          </div>
        )}
      </main>

      {/* Footer Actions */}
      <footer className="ext-footer">
        <button
          type="button"
          onClick={handleRescan}
          disabled={rescanning || restricted || !scannerEnabled}
          className="ext-btn ext-btn-secondary"
          style={{ flex: 1 }}
        >
          <RefreshCw size={14} style={rescanning ? { animation: 'spin 0.9s linear infinite' } : undefined} />
          {rescanning ? 'Scanning...' : 'Re-scan Page'}
        </button>

        <button
          type="button"
          onClick={openDashboard}
          className="ext-btn ext-btn-primary"
          style={{ flex: 1 }}
        >
          Dashboard <ExternalLink size={14} />
        </button>
      </footer>
    </div>
  );
}
