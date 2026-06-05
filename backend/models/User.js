const mongoose = require("mongoose");

const userSchema =
  new mongoose.Schema(
    {
      name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 50,
      },

      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
      },

      password: {
        type: String,
        default: null,
      },

      googleId: {
        type: String,
        default: null,
      },

      profilePicture: {
        type: String,
        default:
          "https://ui-avatars.com/api/?background=2563eb&color=fff",
      },

      role: {
        type: String,
        enum: [
          "user",
          "admin",
        ],
        default: "user",
      },

      isVerified: {
        type: Boolean,
        default: true,
      },

      lastLogin: {
        type: Date,
        default: null,
      },

      searchesCount: {
        type: Number,
        default: 0,
      },

      reportsGenerated: {
        type: Number,
        default: 0,
      },

      favoriteBrands: [
        {
          type: String,
          trim: true,
        },
      ],

      emailAlerts: {
        type: Boolean,
        default: true,
      },

      weeklyReports: {
        type: Boolean,
        default: true,
      },

      competitorTracking: {
        type: Boolean,
        default: false,
      },

      darkMode: {
        type: Boolean,
        default: false,
      },
    },
    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "User",
    userSchema
  );