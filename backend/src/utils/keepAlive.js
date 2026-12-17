const axios = require('axios');
const env = require('../config/env');
const logger = require('./logger');
const aiService = require('../services/aiService');

let keepAliveTimer = null;

/**
 * Starts a periodic keep-alive ping loop in production so free-tier instances
 * (Render backend + Hugging Face Spaces AI server) stay warm and responsive.
 */
function startKeepAlive() {
  if (env.NODE_ENV !== 'production') {
    return null;
  }

  const baseUrl = (env.KEEP_ALIVE_URL || env.RENDER_EXTERNAL_URL || '').replace(/\/+$/, '');
  const intervalMinutes = Math.max(1, Math.min(14, env.KEEP_ALIVE_INTERVAL_MINUTES || 10));
  const intervalMs = intervalMinutes * 60 * 1000;

  if (!baseUrl) {
    logger.info('Keep-alive self-ping skipped (no KEEP_ALIVE_URL or RENDER_EXTERNAL_URL set).');
    return null;
  }

  const pingUrl = `${baseUrl}/ping`;
  logger.info(`Keep-alive ping active: calling ${pingUrl} every ${intervalMinutes} minute(s).`);

  const runPing = async () => {
    try {
      const res = await axios.get(pingUrl, { timeout: 10000 });
      logger.info(`Keep-alive self-ping OK (${res.status})`);
    } catch (err) {
      logger.warn(`Keep-alive self-ping failed: ${err.message}`);
    }

    if (env.KEEP_ALIVE_AI) {
      try {
        const aiHealthy = await aiService.checkHealth();
        logger.info(`Keep-alive AI Space ping: ${aiHealthy ? 'OK' : 'degraded/unreachable'}`);
      } catch {
        // Ignore AI health probe errors during background keep-alive
      }
    }
  };

  keepAliveTimer = setInterval(runPing, intervalMs);
  if (typeof keepAliveTimer.unref === 'function') {
    keepAliveTimer.unref();
  }

  return keepAliveTimer;
}

function stopKeepAlive() {
  if (keepAliveTimer) {
    clearInterval(keepAliveTimer);
    keepAliveTimer = null;
  }
}

module.exports = {
  startKeepAlive,
  stopKeepAlive,
};
