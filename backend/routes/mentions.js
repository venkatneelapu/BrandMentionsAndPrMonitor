const express = require("express");

const Mention = require("../models/Mention");

const auth = require("../middleware/auth");

const {
  searchBrandMentions,
  searchNewsMentions,
} = require("../services/serpapi");

const {
  analyzeMentions,
} = require("../services/sentiment");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Search Brand Mentions
|--------------------------------------------------------------------------
*/

router.get(
  "/:keyword",
  auth,
  async (req, res) => {
    try {
      const { keyword } =
        req.params;

      const webMentions =
        await searchBrandMentions(
          keyword
        );

      const newsMentions =
        await searchNewsMentions(
          keyword
        );

      const allMentions = [
        ...webMentions,
        ...newsMentions,
      ];

      const analysis =
        analyzeMentions(
          allMentions
        );

      const savedMentions =
        await Promise.all(
          analysis.mentions.map(
            async (mention) => {
              try {
                const existingMention =
                  await Mention.findOne(
                    {
                      link:
                        mention.link,
                    }
                  );

                if (
                  existingMention
                ) {
                  return existingMention;
                }

                return await Mention.create(
                  {
                    keyword:
                      mention.keyword,

                    title:
                      mention.title,

                    link:
                      mention.link,

                    snippet:
                      mention.snippet,

                    source:
                      mention.source,

                    sentiment:
                      mention.sentiment,

                    sentimentScore:
                      mention.sentimentScore,

                    riskLevel:
                      mention.riskLevel,

                    publishedAt:
                      mention.publishedAt,
                  }
                );
              } catch (
                error
              ) {
                return null;
              }
            }
          )
        );

      res.status(200).json({
        success: true,

        keyword,

        statistics: {
          total:
            analysis.total,

          positive:
            analysis.positive,

          neutral:
            analysis.neutral,

          negative:
            analysis.negative,

          positivePercentage:
            analysis.positivePercentage,

          neutralPercentage:
            analysis.neutralPercentage,

          negativePercentage:
            analysis.negativePercentage,
        },

        mentions:
          savedMentions.filter(
            Boolean
          ),
      });
    } catch (error) {
      console.error(
        error
      );

      res.status(500).json({
        success: false,
        message:
          "Failed to fetch mentions.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Get All Mentions
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  auth,
  async (req, res) => {
    try {
      const mentions =
        await Mention.find()
          .sort({
            createdAt: -1,
          })
          .limit(100);

      res.json({
        success: true,
        count:
          mentions.length,
        mentions,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to fetch mentions.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Get Mention By ID
|--------------------------------------------------------------------------
*/

router.get(
  "/details/:id",
  auth,
  async (req, res) => {
    try {
      const mention =
        await Mention.findById(
          req.params.id
        );

      if (!mention) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Mention not found.",
          });
      }

      res.json({
        success: true,
        mention,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to fetch mention.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Delete Mention (Admin)
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",
  auth,
  async (req, res) => {
    try {
      if (
        req.user.role !==
        "admin"
      ) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "Admin access required.",
          });
      }

      const mention =
        await Mention.findByIdAndDelete(
          req.params.id
        );

      if (!mention) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Mention not found.",
          });
      }

      res.json({
        success: true,
        message:
          "Mention deleted successfully.",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to delete mention.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| High Risk Mentions
|--------------------------------------------------------------------------
*/

router.get(
  "/risk/high",
  auth,
  async (req, res) => {
    try {
      const mentions =
        await Mention.find({
          riskLevel: "High",
        }).sort({
          createdAt: -1,
        });

      res.json({
        success: true,
        count:
          mentions.length,
        mentions,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to fetch risk mentions.",
      });
    }
  }
);

module.exports = router;