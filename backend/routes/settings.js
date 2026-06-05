const express = require("express");
const User = require("../models/User");
const Report = require("../models/Report");
const Mention = require("../models/Mention");
const auth = require("../middleware/auth");

const router = express.Router();

router.get(
  "/",
  auth,
  async (req, res) => {
    try {
      const user =
        await User.findById(
          req.user._id
        ).select(
          "emailAlerts weeklyReports competitorTracking darkMode"
        );

      res.json({
        success: true,
        settings: user,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
);

router.put(
  "/",
  auth,
  async (req, res) => {
    try {
      const user =
        await User.findByIdAndUpdate(
          req.user._id,
          req.body,
          {
            new: true,
          }
        );

      res.json({
        success: true,
        user,
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
);

router.delete(
  "/account",
  auth,
  async (req, res) => {
    try {
      await Report.deleteMany({
        generatedBy:
          req.user._id,
      });

      await User.findByIdAndDelete(
        req.user._id
      );

      res.json({
        success: true,
        message:
          "Account deleted",
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message:
          error.message,
      });
    }
  }
);

module.exports = router;