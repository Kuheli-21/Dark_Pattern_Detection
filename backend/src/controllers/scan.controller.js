const { scanSchema } = require('../validators/scan.validators');
const aiService = require('../services/aiService');
const Website = require('../models/Website');
const Detection = require('../models/Detection');

const getCategoryForSnippet = (snippet) => {
  const lower = snippet?.toLowerCase() || '';
  if (lower.includes('risk') || lower.includes('no thanks') || lower.includes('prefer') || lower.includes('hate saving') || lower.includes('miss out')) {
    return 'Confirmshaming';
  }
  if (lower.includes('warranty') || lower.includes('basket') || lower.includes('auto-added') || lower.includes('protection')) {
    return 'Sneak into Basket';
  }
  if (lower.includes('left') || lower.includes('stock') || lower.includes('almost gone') || lower.includes('sold out')) {
    return 'Fake Scarcity';
  }
  if (lower.includes('hurry') || lower.includes('timer') || lower.includes('expires') || lower.includes('countdown') || lower.includes('flash') || lower.includes('limited time') || lower.includes('ends in')) {
    return 'Urgency';
  }
  if (lower.includes('bill') || lower.includes('recur') || lower.includes('subscribe') || lower.includes('vip') || lower.includes('try free') || lower.includes('free trial') || lower.includes('auto-renew')) {
    return 'Subscription Trap';
  }
  if (lower.includes('fee') || lower.includes('charge') || lower.includes('processing') || lower.includes('convenience') || lower.includes('surcharge')) {
    return 'Hidden Costs';
  }
  if (lower.includes('other people') || lower.includes('shoppers') || lower.includes('social proof') || lower.includes('looking at') || lower.includes('viewed') || lower.includes('bought this')) {
    return 'Fake Social Proof';
  }
  if (lower.includes('close') || lower.includes('switch') || lower.includes('bait') || lower.includes('jackpot')) {
    return 'Bait and Switch';
  }
  if (lower.includes('popup') || lower.includes('nag')) {
    return 'Nagging';
  }
  if (lower.includes('preselected') || lower.includes('pre-selected') || lower.includes('default') || lower.includes('pre-ticked') || lower.includes('uncheck')) {
    return 'Preselection';
  }
  if (lower.includes('hotline') || lower.includes('cancel by phone') || lower.includes('call to cancel')) {
    return 'Obstruction';
  }
  return 'Forced Action';
};

/**
 * Handles scan requests from the browser extension or client dashboard
 */
const handleScan = async (req, res, next) => {
  try {
    // Support both textSnippets and snippets in body
    const body = {
      url: req.body.url,
      domain: req.body.domain,
      textSnippets: req.body.textSnippets || req.body.snippets || [],
    };

    const validated = scanSchema.parse(body);

    // Call AI microservice
    const aiResponse = await aiService.predict(validated.textSnippets);

    // Normalize AI response predictions array
    const predictions = Array.isArray(aiResponse)
      ? aiResponse
      : aiResponse.predictions || [];

    // Fix 2: Filter out null confidence entries (e.g. empty / whitespace-only snippets)
    const validPredictions = predictions.filter(
      (item) => item && item.confidence !== null && item.confidence !== undefined
    );

    const snippetCount = validPredictions.length;
    const detectionCount = validPredictions.filter((item) => item.isDarkPattern === true).length;

    // Atomically recalculate Website risk score
    const website = await Website.upsertAndRecalculateScore(
      validated.domain,
      snippetCount,
      detectionCount
    );

    // Prepare and insert detection documents (only for flagged dark patterns!)
    const flaggedPredictions = validPredictions.filter((item) => item.isDarkPattern === true);
    if (flaggedPredictions.length > 0) {
      const detectionDocs = flaggedPredictions.map((item) => {
        const textSnippet = item.text || item.snippetText || '';
        return {
          websiteId: website._id,
          userId: req.user ? req.user._id : null,
          snippetText: textSnippet,
          patternType: getCategoryForSnippet(textSnippet),
          isDarkPattern: true,
          confidence: Number(item.confidence),
          sourceUrl: validated.url,
        };
      });

      await Detection.insertMany(detectionDocs);
    }

    // Format response
    const results = validPredictions.map((item) => {
      const textSnippet = item.text || item.snippetText || '';
      const isDark = Boolean(item.isDarkPattern);
      return {
        text: textSnippet,
        snippet: textSnippet,
        isDarkPattern: isDark,
        patternType: isDark ? getCategoryForSnippet(textSnippet) : null,
        confidence: Number(item.confidence),
      };
    });

    return res.status(200).json({
      domain: website.domain,
      riskScore: website.riskScore,
      totalScans: website.totalScans,
      totalDetections: website.totalDetections,
      scannedCount: snippetCount,
      detectedCount: detectionCount,
      results,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  handleScan,
};
