import React from 'react';
import { createRoot } from 'react-dom/client';
import { WarningOverlay } from './components/WarningOverlay';
import { detectEcommerceDom } from './utils/ecommerce';

console.log('🛡️ [PatternGuard Content Script] Active');

let scanDebounceTimer = null;
let domObserver = null;
const DEBOUNCE_DELAY_MS = 1000;

function isDashboardOrigin(origin) {
  if (!origin) return false;
  if (
    origin === 'https://dark-pattern-detection-livid.vercel.app' ||
    origin === 'http://localhost:5173' ||
    origin === 'http://127.0.0.1:5173'
  ) {
    return true;
  }
  return origin.startsWith('https://') && origin.endsWith('.vercel.app') && origin.includes('dark-pattern-detection');
}

function isExtensionContextValid() {
  try {
    return typeof chrome !== 'undefined' && Boolean(chrome.runtime && chrome.runtime.id);
  } catch {
    return false;
  }
}

function safeSendMessage(payload, callback) {
  if (!isExtensionContextValid()) {
    if (domObserver) domObserver.disconnect();
    if (scanDebounceTimer) clearTimeout(scanDebounceTimer);
    return;
  }
  try {
    if (callback) {
      chrome.runtime.sendMessage(payload, callback);
    } else {
      Promise.resolve(chrome.runtime.sendMessage(payload)).catch(() => {});
    }
  } catch {
    if (domObserver) domObserver.disconnect();
  }
}

let injectedElementsMap = new WeakSet();
let scannedSnippetsSet = new Set();
let lastPageKey = getPageKey(window.location.href);

function getPageKey(url) {
  try {
    const u = new URL(url);
    return `${u.origin}${u.pathname}`;
  } catch {
    return url || '';
  }
}

function resetPageTrackingIfNavigated() {
  const currentKey = getPageKey(window.location.href);
  if (currentKey !== lastPageKey) {
    lastPageKey = currentKey;
    scannedSnippetsSet = new Set();
    injectedElementsMap = new WeakSet();
  }
}

function clearAllOverlays() {
  document.querySelectorAll('.dark-pattern-shadow-host').forEach((el) => el.remove());
  injectedElementsMap = new WeakSet();
  scannedSnippetsSet = new Set();
}

/**
 * Extract unique visible text snippets from the DOM (up to 450 snippets for large pages like Amazon)
 */
function extractPageTextSnippets() {
  const textSnippets = [];
  const seenInWalk = new Set();
  const textNodeMap = new Map();

  const walker = document.createTreeWalker(
    document.body || document.documentElement,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: (node) => {
        if (!node || !node.parentElement) return NodeFilter.FILTER_REJECT;

        const parent = node.parentElement;
        if (parent.closest('.dark-pattern-shadow-host')) {
          return NodeFilter.FILTER_REJECT;
        }

        const tag = parent.tagName.toUpperCase();
        if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT', 'OPTION', 'SVG', 'CANVAS', 'CODE', 'PRE'].includes(tag)) {
          return NodeFilter.FILTER_REJECT;
        }

        const style = window.getComputedStyle(parent);
        if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
          return NodeFilter.FILTER_REJECT;
        }

        const trimmed = node.nodeValue.trim().replace(/\s+/g, ' ');
        if (trimmed.length < 5 || trimmed.length > 400) return NodeFilter.FILTER_REJECT;

        return NodeFilter.FILTER_ACCEPT;
      },
    }
  );

  let currentNode;
  while ((currentNode = walker.nextNode())) {
    const text = currentNode.nodeValue.trim().replace(/\s+/g, ' ');
    if (text && !seenInWalk.has(text)) {
      seenInWalk.add(text);
      textSnippets.push(text);
      textNodeMap.set(text, currentNode.parentElement);
      if (textSnippets.length >= 450) break;
    }
  }

  return { textSnippets, textNodeMap };
}

function isSupportedEcommercePage() {
  return detectEcommerceDom(document, window.location.href);
}

function runDOMScan({ force = false, onComplete } = {}) {
  if (!isExtensionContextValid()) {
    if (domObserver) domObserver.disconnect();
    if (scanDebounceTimer) clearTimeout(scanDebounceTimer);
    return;
  }

  if (!isSupportedEcommercePage()) {
    clearAllOverlays();
    safeSendMessage({ action: 'CLEAR_TAB_CACHE', nonEcommerce: true, url: window.location.href });
    if (onComplete) onComplete({ success: false, nonEcommerce: true });
    return;
  }

  resetPageTrackingIfNavigated();
  if (force) {
    clearAllOverlays();
  }

  const executeScan = () => {
    const { textSnippets, textNodeMap } = extractPageTextSnippets();

    const candidateSnippets = force
      ? textSnippets
      : textSnippets.filter((s) => !scannedSnippetsSet.has(s));

    if (candidateSnippets.length === 0) {
      if (onComplete) onComplete({ success: true, unchanged: true });
      return;
    }

    candidateSnippets.forEach((s) => scannedSnippetsSet.add(s));

    const payload = {
      action: 'SCAN_TEXT',
      url: window.location.href,
      domain: window.location.hostname,
      textSnippets: candidateSnippets,
      incremental: !force,
    };

    safeSendMessage(payload, (response) => {
      if (!isExtensionContextValid() || chrome.runtime.lastError) {
        if (chrome.runtime?.lastError) {
          console.warn('⚠️ Extension runtime message error:', chrome.runtime.lastError.message);
        }
        if (onComplete) {
          onComplete({ success: false, error: chrome.runtime?.lastError?.message || 'Extension context invalidated' });
        }
        return;
      }

      if (response && response.success && response.data && response.data.results) {
        handleScanResults(response.data.results, textNodeMap);
      }
      if (onComplete) onComplete(response || { success: false });
    });
  };

  if (!isExtensionContextValid()) return;
  try {
    chrome.storage.local.get(['scannerEnabled'], (result) => {
      if (chrome.runtime.lastError) {
        executeScan();
        return;
      }
      if (result.scannerEnabled === false) {
        if (onComplete) onComplete({ success: false, disabled: true });
        return;
      }
      executeScan();
    });
  } catch {
    executeScan();
  }
}

function handleScanResults(results, textNodeMap) {
  results.forEach((res) => {
    if (res.isDarkPattern) {
      const targetElement = textNodeMap.get(res.snippet);
      if (targetElement && !injectedElementsMap.has(targetElement)) {
        injectShadowWarningOverlay(targetElement, res.snippet, res.confidence, res.patternType);
        injectedElementsMap.add(targetElement);
      }
    }
  });
}

function injectShadowWarningOverlay(parentElement, snippet, confidence, patternType) {
  try {
    if (!parentElement || !parentElement.parentNode) return;

    const shadowHost = document.createElement('div');
    shadowHost.className = 'dark-pattern-shadow-host';
    shadowHost.style.display = 'block';
    shadowHost.style.clear = 'both';

    parentElement.parentNode.insertBefore(shadowHost, parentElement.nextSibling);

    const shadowRoot = shadowHost.attachShadow({ mode: 'open' });
    const mountPoint = document.createElement('div');
    shadowRoot.appendChild(mountPoint);

    const root = createRoot(mountPoint);
    root.render(
      <WarningOverlay
        snippet={snippet}
        confidence={confidence}
        patternType={patternType}
        onDismiss={() => {
          root.unmount();
          shadowHost.remove();
        }}
      />
    );
  } catch (err) {
    console.error('❌ Shadow DOM overlay mounting failed:', err);
  }
}

// Guard against duplicate listener registration if injected manually
if (!window.__patternGuardInjected) {
  window.__patternGuardInjected = true;

  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.action === 'TRIGGER_DOM_SCAN') {
        runDOMScan({
          force: true,
          onComplete: (result) => sendResponse(result),
        });
        return true;
      }

      if (message.action === 'CHECK_ECOMMERCE') {
        const ecommerce = isSupportedEcommercePage();
        if (!ecommerce) {
          clearAllOverlays();
        }
        sendResponse({
          success: true,
          ecommerce,
          url: window.location.href,
          domain: window.location.hostname,
        });
        return false;
      }

      if (message.action === 'EXTRACT_SNIPPETS') {
        if (!isSupportedEcommercePage()) {
          clearAllOverlays();
          safeSendMessage({ action: 'CLEAR_TAB_CACHE', nonEcommerce: true, url: window.location.href });
          sendResponse({
            success: false,
            nonEcommerce: true,
            url: window.location.href,
            domain: window.location.hostname,
            textSnippets: [],
          });
          return false;
        }
        resetPageTrackingIfNavigated();
        const { textSnippets } = extractPageTextSnippets();
        textSnippets.forEach((s) => scannedSnippetsSet.add(s));
        sendResponse({
          success: true,
          url: window.location.href,
          domain: window.location.hostname,
          textSnippets,
        });
        return false;
      }

      if (message.action === 'APPLY_SCAN_RESULTS') {
        clearAllOverlays();
        if (!isSupportedEcommercePage()) {
          sendResponse({ success: false, nonEcommerce: true });
          return false;
        }
        const { textNodeMap } = extractPageTextSnippets();
        if (Array.isArray(message.results)) {
          handleScanResults(message.results, textNodeMap);
        }
        sendResponse({ success: true });
        return false;
      }

      if (message.action === 'CLEAR_OVERLAYS') {
        clearAllOverlays();
        sendResponse({ success: true });
        return false;
      }
    });
  }

  if (isDashboardOrigin(window.location.origin)) {
    window.addEventListener('message', (event) => {
      if (event.source !== window || !isDashboardOrigin(event.origin)) return;
      if (event.data && event.data.type === 'PATTERNGUARD_AUTH_SYNC') {
        safeSendMessage({
          action: 'SYNC_AUTH',
          user: event.data.user || null,
          token: event.data.token || null,
        });
      }
    });
    window.postMessage({ type: 'PATTERNGUARD_AUTH_REQUEST' }, window.location.origin);
  }

  if (document.readyState === 'complete' || document.readyState === 'interactive') {
    runDOMScan();
  } else {
    window.addEventListener('DOMContentLoaded', () => runDOMScan());
  }

  domObserver = new MutationObserver((mutations) => {
    if (!isExtensionContextValid()) {
      domObserver.disconnect();
      if (scanDebounceTimer) clearTimeout(scanDebounceTimer);
      return;
    }

    const onlyShadowHostMutations = mutations.every(
      (m) => m.target && m.target.classList && m.target.classList.contains('dark-pattern-shadow-host')
    );
    if (onlyShadowHostMutations) return;

    if (scanDebounceTimer) clearTimeout(scanDebounceTimer);
    scanDebounceTimer = setTimeout(() => {
      runDOMScan();
    }, DEBOUNCE_DELAY_MS);
  });

  if (document.body) {
    domObserver.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }
}
