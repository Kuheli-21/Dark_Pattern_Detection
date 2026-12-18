const mongoose = require('mongoose');

const websiteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    domain: {
      type: String,
      required: true,
      index: true,
      lowercase: true,
      trim: true,
    },
    riskScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    totalScans: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalDetections: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastScannedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

websiteSchema.index({ userId: 1, domain: 1 }, { unique: true });

/**
 * Calibrated e-commerce risk score (0-100) combining dark-pattern density
 * and total deceptive-pattern exposure so real storefront pages (~1,000+ DOM nodes)
 * do not round down to 0 when multiple dark patterns are present.
 */
websiteSchema.statics.calculateRiskScore = function (totalScans, totalDetections) {
  const scans = Math.max(0, Number(totalScans) || 0);
  const detections = Math.max(0, Number(totalDetections) || 0);
  if (detections === 0 || scans === 0) return 0;

  const densityRatio = detections / scans;
  const densityComponent = Math.min(30, (densityRatio / 0.015) * 30);
  const volumeComponent = 70 * (1 - Math.exp(-detections / 4));

  return Math.min(100, Math.max(1, Math.round(densityComponent + volumeComponent)));
};

/**
 * Atomic upsert and rolling calibrated risk score calculation.
 */
websiteSchema.statics.upsertAndRecalculateScore = async function (
  domain,
  snippetCount,
  detectionCount,
  userId = null
) {
  const normalizedDomain = domain.toLowerCase().trim();
  const ownerFilter = { userId: userId || null, domain: normalizedDomain };

  let website;
  try {
    website = await this.findOneAndUpdate(
      ownerFilter,
      {
        $setOnInsert: { userId: userId || null, domain: normalizedDomain },
        $inc: {
          totalScans: snippetCount,
          totalDetections: detectionCount,
        },
        $set: { lastScannedAt: new Date() },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  } catch (error) {
    // If a duplicate key error happens due to concurrent upsert race, retry once
    if (error.code === 11000) {
      website = await this.findOneAndUpdate(
        ownerFilter,
        {
          $inc: {
            totalScans: snippetCount,
            totalDetections: detectionCount,
          },
          $set: { lastScannedAt: new Date() },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    } else {
      throw error;
    }
  }

  const newScore = this.calculateRiskScore(website.totalScans, website.totalDetections);

  website.riskScore = newScore;
  await website.save();

  return website;
};

const Website = mongoose.model('Website', websiteSchema);

module.exports = Website;
