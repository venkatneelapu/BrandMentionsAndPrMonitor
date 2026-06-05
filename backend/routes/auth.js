const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const auth = require("../middleware/auth");

const {
  passport,
  generateGoogleToken,
} = require("../services/googleAuth");

const router = express.Router();

/*
|--------------------------------------------------------------------------
| Generate JWT
|--------------------------------------------------------------------------
*/

const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      email: user.email,
      role: user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: "7d",
    }
  );
};

/*
|--------------------------------------------------------------------------
| Signup
|--------------------------------------------------------------------------
*/

router.post(
  "/signup",
  async (req, res) => {
    try {
      const {
        name,
        email,
        password,
      } = req.body;

      if (
        !name ||
        !email ||
        !password
      ) {
        return res.status(400).json({
          success: false,
          message:
            "All fields are required.",
        });
      }

      const existingUser =
        await User.findOne({
          email,
        });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message:
            "User already exists.",
        });
      }

      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );

      const user =
        await User.create({
          name,
          email,
          password:
            hashedPassword,
          role: "admin",
          isVerified: true,
        });

      const token =
        generateToken(user);

      res.status(201).json({
        success: true,
        message:
          "Account created successfully.",
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profilePicture:
                user.profilePicture,
            }
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Signup failed.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Login
|--------------------------------------------------------------------------
*/

router.post(
  "/login",
  async (req, res) => {
    try {
      const {
        email,
        password,
      } = req.body;

      const user =
        await User.findOne({
          email,
        });

      if (!user) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid credentials.",
        });
      }

      if (!user.password) {
        return res.status(400).json({
          success: false,
          message:
            "Please login with Google.",
        });
      }

      const isMatch =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!isMatch) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid credentials.",
        });
      }

      user.lastLogin =
        new Date();

      await user.save();

      const token =
        generateToken(user);

      res.json({
        success: true,
        token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            profilePicture:
                user.profilePicture,
            }
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        success: false,
        message:
          "Login failed.",
      });
    }
  }
);

/*
|--------------------------------------------------------------------------
| Google Login
|--------------------------------------------------------------------------
*/

router.get(
  "/google",
  passport.authenticate(
    "google",
    {
      scope: [
        "profile",
        "email",
      ],
    }
  )
);

/*
|--------------------------------------------------------------------------
| Google Callback
|--------------------------------------------------------------------------
*/

router.get(
  "/google/callback",
  passport.authenticate(
    "google",
    {
      session: false,
      failureRedirect:
        "/login",
    }
  ),
  async (req, res) => {
    try {
      const token =
        generateGoogleToken(
          req.user
        );

      const frontendUrl =
        process.env
          .FRONTEND_URL;

      res.redirect(
        `${frontendUrl}/login-success?token=${token}`
      );
    } catch (error) {
      res.redirect(
        `${process.env.FRONTEND_URL}/login`
      );
    }
  }
);

/*
|--------------------------------------------------------------------------
| Current User
|--------------------------------------------------------------------------
*/

router.get(
  "/me",
  auth,
  async (req, res) => {
    res.json({
      success: true,
      user: req.user,
    });
  }
);

/*
|--------------------------------------------------------------------------
| Profile
|--------------------------------------------------------------------------
*/

router.get(
  "/profile",
  auth,
  async (req, res) => {
    res.json({
      success: true,
      profile:
        req.user,
    });
  }
);

/*
|--------------------------------------------------------------------------
| Logout
|--------------------------------------------------------------------------
*/

router.post(
  "/logout",
  auth,
  async (req, res) => {
    res.json({
      success: true,
      message:
        "Logged out successfully.",
    });
  }
);

module.exports = router;