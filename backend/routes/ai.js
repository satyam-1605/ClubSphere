const express = require("express");
const aiRouter = express.Router();

const aiController = require("../controllers/aiController");
const userMiddleware = require("../middleware/userMiddleware");


/**
 * =============================
 * RECOMMENDATION ROUTES
 * =============================
 */

// Personalized event recommendations
aiRouter.get(
    "/events",
    userMiddleware,
    aiController.getEventRecommendations
);

// Personalized club recommendations
aiRouter.get(
    "/clubs",
    userMiddleware,
    aiController.getClubRecommendations
);

// Trending events (public)
aiRouter.get(
    "/trending",
    aiController.getTrendingEvents
);



/**
 * =============================
 * GEMINI AI ROUTES
 * =============================
 */

// Generate event description
aiRouter.post(
    "/generate-description",
    userMiddleware,
    aiController.generateEventDescription
);

// FAQ chatbot
aiRouter.post(
    "/chat",
    aiController.answerFAQ
);

// Sentiment analysis
aiRouter.post(
    "/sentiment",
    userMiddleware,
    aiController.analyzeSentiment
);



module.exports = aiRouter;