const express = require("express");
const User = require("../models/User");
const Mention = require("../models/Mention");
const Report = require("../models/Report");

const auth = require("../middleware/auth");
const admin = require("../middleware/admin");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Get All Users
|--------------------------------------------------------------------------
*/

router.get(
  "/users",
  auth,
  admin,
  async (req, res) => {
    try {
      const users =
        await User.find()
          .select("-password")
          .sort({
            createdAt: -1,
          });

      res.status(200).json({
        success: true,
        count: users.length,
        users,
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

/*
|--------------------------------------------------------------------------
| Dashboard Statistics
|--------------------------------------------------------------------------
*/

router.get(
  "/stats",
  auth,
  admin,
  async (req, res) => {
    try {
      const totalUsers =
        await User.countDocuments();

      const totalMentions =
        await Mention.countDocuments();

      const totalReports =
        await Report.countDocuments();

      const admins =
        await User.countDocuments(
          {
            role: "admin",
          }
        );

      res.json({
        success: true,
        stats: {
          totalUsers,
          totalMentions,
          totalReports,
          admins,
        },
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

/*
|--------------------------------------------------------------------------
| Recent Users
|--------------------------------------------------------------------------
*/

router.get(
  "/recent-users",
  auth,
  admin,
  async (req, res) => {
    try {
      const users =
        await User.find()
          .select("-password")
          .sort({
            createdAt: -1,
          })
          .limit(10);

      res.json({
        success: true,
        users,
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