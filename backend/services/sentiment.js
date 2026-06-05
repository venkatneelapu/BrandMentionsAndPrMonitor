const Sentiment = require("sentiment");

const sentimentAnalyzer = new Sentiment();

const analyzeSentiment = (text = "") => {
  try {
    const result =
      sentimentAnalyzer.analyze(text);

    let sentiment = "Neutral";
    let riskLevel = "Low";

    if (result.score > 2) {
      sentiment = "Positive";
      riskLevel = "Low";
    } else if (result.score < -2) {
      sentiment = "Negative";
      riskLevel = "High";
    } else {
      sentiment = "Neutral";
      riskLevel = "Medium";
    }

    const sentimentScore = Math.max(
      0,
      Math.min(
        100,
        Math.round(
          ((result.score + 10) / 20) *
            100
        )
      )
    );

    return {
      sentiment,
      sentimentScore,
      riskLevel,
      rawScore: result.score,
      comparative:
        result.comparative,
      positiveWords:
        result.positive,
      negativeWords:
        result.negative,
    };
  } catch (error) {
    console.error(
      "Sentiment Analysis Error:",
      error
    );

    return {
      sentiment: "Neutral",
      sentimentScore: 50,
      riskLevel: "Medium",
      rawScore: 0,
      comparative: 0,
      positiveWords: [],
      negativeWords: [],
    };
  }
};

const analyzeMentions =
  (mentions = []) => {
    let positive = 0;
    let neutral = 0;
    let negative = 0;

    const analyzedMentions =
      mentions.map((mention) => {
        const text = `
          ${mention.title || ""}
          ${mention.snippet || ""}
        `;

        const analysis =
          analyzeSentiment(text);

        if (
          analysis.sentiment ===
          "Positive"
        ) {
          positive++;
        } else if (
          analysis.sentiment ===
          "Negative"
        ) {
          negative++;
        } else {
          neutral++;
        }

        return {
          ...mention,
          sentiment:
            analysis.sentiment,
          sentimentScore:
            analysis.sentimentScore,
          riskLevel:
            analysis.riskLevel,
        };
      });

    const total =
      analyzedMentions.length;

    return {
      total,
      positive,
      neutral,
      negative,
      positivePercentage:
        total > 0
          ? Math.round(
              (positive / total) *
                100
            )
          : 0,
      neutralPercentage:
        total > 0
          ? Math.round(
              (neutral / total) *
                100
            )
          : 0,
      negativePercentage:
        total > 0
          ? Math.round(
              (negative / total) *
                100
            )
          : 0,
      mentions:
        analyzedMentions,
    };
  };

module.exports = {
  analyzeSentiment,
  analyzeMentions,
};