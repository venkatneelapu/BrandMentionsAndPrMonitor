const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema(
  {
    keyword: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },

    generatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    totalMentions: {
      type: Number,
      default: 0,
    },

    positiveMentions: {
      type: Number,
      default: 0,
    },

    neutralMentions: {
      type: Number,
      default: 0,
    },

    negativeMentions: {
      type: Number,
      default: 0,
    },

    positivePercentage: {
      type: Number,
      default: 0,
    },

    neutralPercentage: {
      type: Number,
      default: 0,
    },

    negativePercentage: {
      type: Number,
      default: 0,
    },

    riskScore: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },

    riskLevel: {
      type: String,
      enum: ["Low", "Medium", "High"],
      default: "Low",
    },

    executiveSummary: {
      type: String,
      default: "",
    },

    aiRecommendations: [
      {
        type: String,
      },
    ],

    trendingTopics: [
      {
        type: String,
      },
    ],

    sources: [
      {
        title: String,
        source: String,
        url: String,
      },
    ],

    reportType: {
      type: String,
      enum: [
        "Brand Monitoring",
        "Competitor Analysis",
        "PR Analysis",
        "Sentiment Analysis",
      ],
      default: "Brand Monitoring",
    },

    status: {
      type: String,
      enum: [
        "Generated",
        "Processing",
        "Failed",
      ],
      default: "Generated",
    },
  },
  {
    timestamps: true,
  }
);

reportSchema.index({
  keyword: 1,
  createdAt: -1,
});

reportSchema.index({
  generatedBy: 1,
});

module.exports = mongoose.model(
  "Report",
  reportSchema
);