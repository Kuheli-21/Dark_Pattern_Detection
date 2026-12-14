// Chrome Extension Manifest V3 Background Service Worker

console.log('🛡️ [PatternGuard Service Worker] Initialized');

const BACKEND_SCAN_URL = 'http://localhost:5000/api/scan';

function getPageKey(url) {
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`;
  } catch {
    return url || '';
  }
}

function isExcludedUrl(url) {
  if (!url || typeof url !== 'string') return true;
  try {
    const u = new URL(url);
    const proto = u.protocol.toLowerCase();
    if (['chrome:', 'edge:', 'about:', 'chrome-extension:', 'moz-extension:', 'devtools:'].includes(proto)) {
      return true;
    }
    const host = u.hostname.toLowerCase();
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]') {
      return true;
    }
    return false;
  } catch {
    return true;
  }
}

function clearTabState(tabId) {
  if (!tabId) return;
  if (chrome.action) {
    chrome.action.setBadgeText({ text: '', tabId }).catch?.(() => {});
  }
  chrome.storage.local.get(['scansByTab'], (res) => {
    const scansByTab = res.scansByTab || {};
    if (scansByTab[tabId]) {
      delete scansByTab[tabId];
      chrome.storage.local.set({ scansByTab });
    }
  });
}

// Clean up per-tab scan cache when a tab closes or navigates to a different page
if (chrome.tabs && chrome.tabs.onRemoved) {
  chrome.tabs.onRemoved.addListener((tabId) => clearTabState(tabId));
}

if (chrome.tabs && chrome.tabs.onUpdated) {
  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (!changeInfo.url) return;
    if (isExcludedUrl(changeInfo.url)) {
      clearTabState(tabId);
      return;
    }
    const nextKey = getPageKey(changeInfo.url);
    chrome.storage.local.get(['scansByTab'], (res) => {
      const scansByTab = res.scansByTab || {};
      const existing = scansByTab[tabId];
      if (existing && getPageKey(existing.url) !== nextKey) {
        delete scansByTab[tabId];
        chrome.storage.local.set({ scansByTab });
        if (chrome.action) {
          chrome.action.setBadgeText({ text: '', tabId }).catch?.(() => {});
        }
      }
    });
  });
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'CLEAR_TAB_CACHE') {
    const tabId = sender.tab ? sender.tab.id : request.tabId;
    clearTabState(tabId);
    sendResponse({ success: true });
    return false;
  }

  if (request.action === 'SCAN_TEXT') {
    const tabId = sender.tab ? sender.tab.id : request.tabId;
    const { url, domain, textSnippets = [], incremental = false } = request;

    if (!tabId) {
      sendResponse({ success: false, error: 'Missing active tab identifier.' });
      return false;
    }

    if (isExcludedUrl(url) || (domain && isExcludedUrl(`http://${domain}`))) {
      clearTabState(tabId);
      sendResponse({
        success: false,
        excluded: true,
        error: 'Local dashboard & browser system pages are excluded from scanning.'
      });
      return false;
    }

    if (!Array.isArray(textSnippets) || textSnippets.length === 0) {
      sendResponse({ success: false, error: 'No text snippets found to scan on this page.' });
      return false;
    }

    // Send in batches of 150 so large pages (like Amazon/Flipkart) get full coverage without exceeding request limits
    scanInChunks(url, domain, textSnippets, 150)
      .then((combined) => {
        chrome.storage.local.get(['scansByTab'], (stored) => {
          const scansByTab = stored.scansByTab || {};
          const existing = scansByTab[tabId];
          const samePage =
            existing &&
            (existing.domain === domain || getPageKey(existing.url) === getPageKey(url));

          let mergedResults = combined.results || [];
          if (incremental && samePage && Array.isArray(existing.results)) {
            const bySnippet = new Map();
            existing.results.forEach((r) => bySnippet.set(r.snippet, r));
            mergedResults.forEach((r) => bySnippet.set(r.snippet, r));
            mergedResults = Array.from(bySnippet.values());
          }

          const flaggedCount = mergedResults.filter((r) => r.isDarkPattern).length;
          const websiteRiskScore = combined.riskScore ?? 0;

          if (chrome.action) {
            if (flaggedCount > 0) {
              chrome.action.setBadgeText({ text: String(flaggedCount), tabId });
              chrome.action.setBadgeBackgroundColor({ color: '#e11d48', tabId });
            } else {
              chrome.action.setBadgeText({ text: 'OK', tabId });
              chrome.action.setBadgeBackgroundColor({ color: '#059669', tabId });
            }
          }

          const tabRecord = {
            tabId,
            url,
            domain,
            results: mergedResults,
            flaggedCount,
            scannedCount: mergedResults.length,
            websiteRiskScore,
            totalScans: combined.totalScans ?? mergedResults.length,
            totalDetections: combined.totalDetections ?? flaggedCount,
            error: null,
            timestamp: Date.now(),
          };

          scansByTab[tabId] = tabRecord;
          chrome.storage.local.set({ scansByTab }, () => {
            sendResponse({ success: true, data: tabRecord });
          });
        });
      })
      .catch((err) => {
        console.error('❌ [Background Worker] Scan API Error:', err.message);

        if (chrome.action) {
          chrome.action.setBadgeText({ text: '!', tabId });
          chrome.action.setBadgeBackgroundColor({ color: '#d97706', tabId });
        }

        chrome.storage.local.get(['scansByTab'], (stored) => {
          const scansByTab = stored.scansByTab || {};
          scansByTab[tabId] = {
            tabId,
            url,
            domain,
            results: [],
            flaggedCount: 0,
            scannedCount: 0,
            websiteRiskScore: null,
            error: err.message || 'Backend API unreachable (localhost:5000).',
            timestamp: Date.now(),
          };
          chrome.storage.local.set({ scansByTab }, () => {
            sendResponse({ success: false, error: err.message });
          });
        });
      });

    return true;
  }
});

async function scanInChunks(url, domain, textSnippets, chunkSize = 150) {
  const chunks = [];
  for (let i = 0; i < textSnippets.length; i += chunkSize) {
    chunks.push(textSnippets.slice(i, i + chunkSize));
  }

  let allResults = [];
  let latestMeta = {};

  for (const chunk of chunks) {
    const res = await performScanApi(url, domain, chunk);
    if (res?.results) {
      allResults = allResults.concat(res.results);
    }
    latestMeta = {
      riskScore: res.riskScore !== undefined ? res.riskScore : res.websiteRiskScore ?? 0,
      totalScans: res.totalScans,
      totalDetections: res.totalDetections,
    };
  }

  return {
    ...latestMeta,
    results: allResults,
  };
}

async function performScanApi(url, domain, textSnippets) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);

  try {
    const res = await fetch(BACKEND_SCAN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, domain, textSnippets }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      let msg = `Backend returned HTTP ${res.status}`;
      try {
        const body = await res.json();
        if (body?.error?.message) msg = body.error.message;
      } catch {
        // ignore JSON parse failure
      }
      throw new Error(msg);
    }

    return await res.json();
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      throw new Error('Scan timed out. Please try again.');
    }
    throw new Error(
      err.message?.includes('Failed to fetch')
        ? 'PatternGuard service is currently offline.'
        : err.message || 'Could not complete scan.'
    );
  }
}
