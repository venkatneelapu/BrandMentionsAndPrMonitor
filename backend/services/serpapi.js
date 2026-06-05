const axios = require("axios");

const SERP_API_URL =
  "https://serpapi.com/search.json";

const searchBrandMentions =
  async (keyword) => {
    try {
      const response =
        await axios.get(
          SERP_API_URL,
          {
            params: {
              engine: "google",
              q: keyword,
              api_key:
                process.env
                  .SERP_API_KEY,
              num: 20,
              hl: "en",
              gl: "us",
            },
            timeout: 15000,
          }
        );

      const organicResults =
        response.data
          .organic_results || [];

      const mentions =
        organicResults.map(
          (result) => ({
            keyword,

            title:
              result.title || "",

            link:
              result.link || "",

            snippet:
              result.snippet || "",

            source:
              result.source ||
              "Google",

            publishedAt:
              result.date ||
              "Unknown",
          })
        );

      return mentions;
    } catch (error) {
      console.error(
        "SerpAPI Search Error:",
        error.response?.data ||
          error.message
      );

      return [];
    }
  };

const searchNewsMentions =
  async (keyword) => {
    try {
      const response =
        await axios.get(
          SERP_API_URL,
          {
            params: {
              engine: "google_news",
              q: keyword,
              api_key:
                process.env
                  .SERP_API_KEY,
              hl: "en",
              gl: "us",
            },
            timeout: 15000,
          }
        );

      const newsResults =
        response.data.news_results ||
        [];

      const mentions =
        newsResults.map(
          (news) => ({
            keyword,

            title:
              news.title || "",

            link:
              news.link || "",

            snippet:
              news.snippet || "",

            source:
              news.source ||
              "Google News",

            publishedAt:
              news.date ||
              "Unknown",
          })
        );

      return mentions;
    } catch (error) {
      console.error(
        "SerpAPI News Error:",
        error.response?.data ||
          error.message
      );

      return [];
    }
  };

const getCompetitorMentions =
  async (brands = []) => {
    try {
      const results =
        await Promise.all(
          brands.map(
            async (brand) => {
              const mentions =
                await searchNewsMentions(
                  brand
                );

              return {
                brand,
                mentionsCount:
                  mentions.length,
                mentions,
              };
            }
          )
        );

      return results;
    } catch (error) {
      console.error(
        "Competitor Search Error:",
        error.message
      );

      return [];
    }
  };

module.exports = {
  searchBrandMentions,
  searchNewsMentions,
  getCompetitorMentions,
};