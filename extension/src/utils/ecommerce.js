const SYSTEM_PROTOCOLS = new Set([
  'chrome:',
  'edge:',
  'brave:',
  'about:',
  'chrome-extension:',
  'moz-extension:',
  'devtools:',
  'view-source:'
]);

const NON_ECOMMERCE_HOSTS = [
  'localhost',
  '127.0.0.1',
  '::1',
  'youtube.com',
  'youtu.be',
  'google.com',
  'gmail.com',
  'mail.google.com',
  'docs.google.com',
  'drive.google.com',
  'calendar.google.com',
  'meet.google.com',
  'play.google.com',
  'chromewebstore.google.com',
  'github.com',
  'gitlab.com',
  'bitbucket.org',
  'stackoverflow.com',
  'chatgpt.com',
  'openai.com',
  'claude.ai',
  'gemini.google.com',
  'perplexity.ai',
  'twitter.com',
  'x.com',
  'facebook.com',
  'instagram.com',
  'reddit.com',
  'linkedin.com',
  'discord.com',
  'slack.com',
  'notion.so',
  'figma.com',
  'render.com',
  'onrender.com',
  'vercel.com',
  'vercel.app',
  'netlify.app',
  'netlify.com',
  'huggingface.co',
  'hf.space',
  'wikipedia.org',
  'whatsapp.com',
  'netflix.com',
  'spotify.com',
  'twitch.tv',
  'zoom.us',
  'medium.com',
  'substack.com',
  'npmjs.com',
  'pypi.org',
  'bing.com',
  'duckduckgo.com',
  'yahoo.com'
];

const KNOWN_ECOMMERCE_HOSTS = [
  'amazon.',
  'flipkart.',
  'myntra.',
  'ajio.',
  'nykaa.',
  'meesho.',
  'tatacliq.',
  'snapdeal.',
  'reliancedigital.',
  'croma.',
  'jiomart.',
  'bigbasket.',
  'blinkit.',
  'zepto.',
  'swiggy.',
  'zomato.',
  'ebay.',
  'walmart.',
  'target.',
  'bestbuy.',
  'etsy.',
  'aliexpress.',
  'alibaba.',
  'shein.',
  'myshopify.',
  'shopify.',
  'asos.',
  'zara.',
  'hm.',
  'nike.',
  'adidas.',
  'puma.',
  'decathlon.',
  'ikea.',
  'wayfair.',
  'newegg.',
  'sephora.',
  'lenskart.',
  'firstcry.',
  'boat-lifestyle.',
  'mamaearth.',
  'purplle.',
  'paytmmall.',
  'booking.',
  'makemytrip.',
  'goibibo.',
  'agoda.',
  'expedia.',
  'airbnb.',
  'cleartrip.',
  'yatra.',
  'ixigo.',
  'irctc.',
  'shopping.google.'
];

const ECOMMERCE_PATHS = [
  '/cart',
  '/checkout',
  '/basket',
  '/bag',
  '/product/',
  '/products/',
  '/dp/',
  '/gp/buy',
  '/buy/',
  '/order/',
  '/shop/'
];

export function isSystemOrLocalUrl(url) {
  if (!url || typeof url !== 'string') return true;
  try {
    const u = new URL(url);
    if (SYSTEM_PROTOCOLS.has(u.protocol.toLowerCase())) return true;
    const host = u.hostname.toLowerCase();
    return host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]';
  } catch {
    return true;
  }
}

export function isNonEcommerceHost(hostnameOrUrl) {
  if (!hostnameOrUrl || typeof hostnameOrUrl !== 'string') return true;
  let host = hostnameOrUrl.toLowerCase().trim();
  try {
    if (host.includes('://')) {
      const u = new URL(host);
      if (SYSTEM_PROTOCOLS.has(u.protocol.toLowerCase())) return true;
      host = u.hostname.toLowerCase();
    }
  } catch {
    return true;
  }

  if (!host) return true;
  if (host.startsWith('shopping.google.')) return false;

  return NON_ECOMMERCE_HOSTS.some((blocked) => host === blocked || host.endsWith(`.${blocked}`));
}

export function isKnownEcommerceUrl(url) {
  if (isSystemOrLocalUrl(url) || isNonEcommerceHost(url)) return false;
  try {
    const u = new URL(url);
    const host = u.hostname.toLowerCase();
    const path = u.pathname.toLowerCase();

    if (KNOWN_ECOMMERCE_HOSTS.some((marker) => host.includes(marker))) {
      return true;
    }
    if (host.startsWith('shop.') || host.startsWith('store.')) {
      return true;
    }
    if (ECOMMERCE_PATHS.some((seg) => path.includes(seg))) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export function detectEcommerceDom(doc = document, url = window.location.href) {
  if (isSystemOrLocalUrl(url) || isNonEcommerceHost(url)) {
    return false;
  }
  if (isKnownEcommerceUrl(url)) {
    return true;
  }
  if (!doc || !doc.body) return false;

  let signals = 0;

  // Signal 1: Shopping platform metadata or Schema.org Product JSON-LD
  const platformMeta = doc.querySelector(
    'meta[name="generator"][content*="shopify" i], meta[name="generator"][content*="woocommerce" i], meta[name="generator"][content*="magento" i], meta[name="generator"][content*="bigcommerce" i], meta[property="og:type"][content*="product" i], link[href*="cdn.shopify.com"], link[href*="woocommerce"]'
  );
  if (platformMeta) signals += 2;

  const ldScripts = doc.querySelectorAll('script[type="application/ld+json"]');
  for (const s of ldScripts) {
    const txt = s.textContent || '';
    if (/"@type"\s*:\s*"(Product|Offer|AggregateOffer)"/i.test(txt)) {
      signals += 2;
      break;
    }
  }

  // Signal 2: Visible Add-to-Cart / Buy / Checkout buttons or cart links
  const actionEls = Array.from(
    doc.querySelectorAll('button, a, input[type="submit"], input[type="button"], [role="button"]')
  ).slice(0, 260);
  const hasCartAction = actionEls.some((el) => {
    const label = (el.textContent || el.value || el.getAttribute('aria-label') || '').trim();
    const href = (el.getAttribute('href') || '').toLowerCase();
    return (
      /\b(add to cart|add to bag|buy now|proceed to checkout|go to cart|view cart|place order|add to basket|checkout)\b/i.test(
        label
      ) ||
      href.includes('/cart') ||
      href.includes('/checkout')
    );
  });
  if (hasCartAction) signals += 1;

  // Signal 3: Cart summary / price indicators on page
  const bodySample = (doc.body.innerText || '').slice(0, 6000);
  const hasPrice = /(?:₹|Rs\.?|USD|\$|€|£)\s?\d[\d,]*(?:\.\d{1,2})?/i.test(bodySample);
  const hasOrderSummary = /\b(subtotal|shipping|free delivery|cash on delivery|order summary|add to cart|in stock|out of stock)\b/i.test(
    bodySample
  );
  if (hasPrice && hasOrderSummary) signals += 1;

  return signals >= 2;
}
