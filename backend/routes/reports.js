const express = require("express");

const Report = require("../models/Report");
const Mention = require("../models/Mention");

const auth = require("../middleware/auth");

const {
  generateSummary,
  generateRecommendations,
} = require("../services/summary");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Generate Report
|--------------------------------------------------------------------------
*/

router.post(
  "/generate/:keyword",
  auth,
  async (req, res) => {
    try {
      const { keyword } =
        req.params;

      const mentions =
        await Mention.find({
          keyword: new RegExp(
            keyword,
            "i"
          ),
        });

      if (
        mentions.length === 0
      ) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "No mentions found for this keyword.",
          });
      }

      const totalMentions =
        mentions.length;

      const positiveMentions =
        mentions.filter(
          (item) =>
            item.sentiment ===
            "Positive"
        ).length;

      const neutralMentions =
        mentions.filter(
          (item) =>
            item.sentiment ===
            "Neutral"
        ).length;

      const negativeMentions =
        mentions.filter(
          (item) =>
            item.sentiment ===
            "Negative"
        ).length;

      const positivePercentage =
        Math.round(
          (positiveMentions /
            totalMentions) *
            100
        );

      const neutralPercentage =
        Math.round(
          (neutralMentions /
            totalMentions) *
            100
        );

      const negativePercentage =
        Math.round(
          (negativeMentions /
            totalMentions) *
            100
        );

      let riskLevel = "Low";
      let riskScore = 20;

      if (
        negativePercentage >= 20
      ) {
        riskLevel = "Medium";
        riskScore = 55;
      }

      if (
        negativePercentage >= 40
      ) {
        riskLevel = "High";
        riskScore = 85;
      }

      const trendingTopics = [
        ...new Set(
          mentions
            .flatMap((item) =>
              item.title
                ?.split(" ")
                .filter(
                  (word) =>
                    word.length >
                    5
                )
            )
            .slice(0, 15)
        ),
      ].slice(0, 5);

      const executiveSummary =
        generateSummary({
          keyword,
          totalMentions,
          positiveMentions,
          neutralMentions,
          negativeMentions,
          riskLevel,
          trendingTopics,
        });

      const aiRecommendations =
        generateRecommendations({
          positivePercentage,
          negativePercentage,
          riskLevel,
        });

      const report =
        await Report.create({
          keyword,

          generatedBy:
            req.user._id,

          totalMentions,

          positiveMentions,

          neutralMentions,

          negativeMentions,

          positivePercentage,

          neutralPercentage,

          negativePercentage,

          riskScore,

          riskLevel,

          executiveSummary,

          aiRecommendations,

          trendingTopics,

          reportType:
            "Brand Monitoring",

          status:
            "Generated",
        });

      res.status(201).json({
        success: true,
        report,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Failed to generate report.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Get All Reports
|--------------------------------------------------------------------------
*/

router.get(
  "/",
  auth,
  async (req, res) => {
    try {
      const reports =
        await Report.find()
          .populate(
            "generatedBy",
            "name email"
          )
          .sort({
            createdAt: -1,
          });

      res.json({
        success: true,
        count:
          reports.length,
        reports,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to fetch reports.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Get Report By ID
|--------------------------------------------------------------------------
*/

router.get(
  "/:id",
  auth,
  async (req, res) => {
    try {
      const report =
        await Report.findById(
          req.params.id
        ).populate(
          "generatedBy",
          "name email"
        );

      if (!report) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Report not found.",
          });
      }

      res.json({
        success: true,
        report,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to fetch report.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Delete Report
|--------------------------------------------------------------------------
*/

router.delete(
  "/:id",
  auth,
  async (req, res) => {
    try {
      const report =
        await Report.findById(
          req.params.id
        );

      if (!report) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              "Report not found.",
          });
      }

      const isOwner =
        report.generatedBy.toString() ===
        req.user._id.toString();

      const isAdmin =
        req.user.role ===
        "admin";

      if (
        !isOwner &&
        !isAdmin
      ) {
        return res
          .status(403)
          .json({
            success: false,
            message:
              "Not authorized.",
          });
      }

      await Report.findByIdAndDelete(
        req.params.id
      );

      res.json({
        success: true,
        message:
          "Report deleted successfully.",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to delete report.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Dashboard Analytics
|--------------------------------------------------------------------------
*/

router.get(
  "/analytics/overview",
  auth,
  async (req, res) => {
    try {
      const totalReports =
        await Report.countDocuments();

      const totalMentions =
        await Mention.countDocuments();

      const highRiskMentions =
        await Mention.countDocuments(
          {
            riskLevel:
              "High",
          }
        );

      const usersReports =
        await Report.countDocuments(
          {
            generatedBy:
              req.user._id,
          }
        );

      res.json({
        success: true,
        analytics: {
          totalReports,
          totalMentions,
          highRiskMentions,
          usersReports,
        },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          "Failed to load analytics.",
      });
    }
  }
);

module.exports = router;