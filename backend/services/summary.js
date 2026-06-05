const generateSummary = ({
  keyword,
  totalMentions = 0,
  positiveMentions = 0,
  neutralMentions = 0,
  negativeMentions = 0,
  riskLevel = "Low",
  trendingTopics = [],
}) => {
  try {
    const positivePercentage =
      totalMentions > 0
        ? Math.round(
            (positiveMentions /
              totalMentions) *
              100
          )
        : 0;

    const negativePercentage =
      totalMentions > 0
        ? Math.round(
            (negativeMentions /
              totalMentions) *
              100
          )
        : 0;

    let sentimentOverview =
      "Overall sentiment is balanced.";

    if (
      positivePercentage >= 60
    ) {
      sentimentOverview =
        "Overall sentiment is strongly positive with favorable public perception.";
    } else if (
      negativePercentage >= 30
    ) {
      sentimentOverview =
        "Negative sentiment is significant and requires attention.";
    }

    let riskAnalysis =
      "Brand reputation risk is currently low.";

    if (riskLevel === "Medium") {
      riskAnalysis =
        "Some reputation risks have been detected and should be monitored closely.";
    }

    if (riskLevel === "High") {
      riskAnalysis =
        "High reputation risk detected. Immediate monitoring and response are recommended.";
    }

    const topicsText =
      trendingTopics.length > 0
        ? trendingTopics.join(", ")
        : "No significant topics identified";

    return `
Executive Summary for ${keyword}

A total of ${totalMentions} brand mentions were analyzed.

Positive Mentions: ${positiveMentions}
Neutral Mentions: ${neutralMentions}
Negative Mentions: ${negativeMentions}

${sentimentOverview}

Risk Assessment:
${riskAnalysis}

Trending Topics:
${topicsText}

Recommendation:
Continue monitoring media coverage, customer feedback, and competitor activity to maintain a strong brand reputation.
    `.trim();
  } catch (error) {
    console.error(
      "Summary Generation Error:",
      error
    );

    return `Unable to generate summary for ${keyword}.`;
  }
};

const generateRecommendations = ({
  positivePercentage = 0,
  negativePercentage = 0,
  riskLevel = "Low",
}) => {
  const recommendations = [];

  if (
    positivePercentage >= 60
  ) {
    recommendations.push(
      "Promote positive media coverage through social and PR channels."
    );
  }

  if (
    negativePercentage >= 20
  ) {
    recommendations.push(
      "Investigate sources of negative sentiment and address customer concerns quickly."
    );
  }

  if (riskLevel === "Medium") {
    recommendations.push(
      "Increase monitoring frequency for emerging issues."
    );
  }

  if (riskLevel === "High") {
    recommendations.push(
      "Activate crisis communication procedures and prepare PR responses."
    );
  }

  recommendations.push(
    "Track competitor activity regularly."
  );

  recommendations.push(
    "Review sentiment trends weekly."
  );

  return recommendations;
};

module.exports = {
  generateSummary,
  generateRecommendations,
};