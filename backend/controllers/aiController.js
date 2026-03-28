const recommendationService = require("../services/recommendationservice");
const geminiService = require("../services/geminiService");

const Event = require("../models/event");
const Club = require("../models/club");


const logger = require("../utils/logger");

/**
 * ============================
 * EVENT RECOMMENDATIONS
 * ============================
 */
exports.getEventRecommendations = async (req, res) => {
    const startTime = Date.now();

    try {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: "User not authenticated"
            });
        }

        const userId = req.userId;
        const limitNum = Math.min(parseInt(req.query.limit) || 10, 50);

        logger.info(`📥 Event recommendations requested for user ${userId}`);

        const events = await Event.find({
            startDate: { $gt: new Date() },
            status: "published"
        })
        .select("title category tags startDate viewCount club description")
        .populate("club", "name category logoUrl")
        .lean();

        if (!events.length) {
            return res.json({
                success: true,
                data: [],
                message: "No upcoming events found"
            });
        }

        const recommendations = recommendationService.getEventRecommendations(
            req.user,
            events,
            limitNum
        );

        const duration = Date.now() - startTime;

        logger.info(`✅ Generated ${recommendations.length} event recommendations for ${userId} in ${duration}ms`);

        res.json({
            success: true,
            data: recommendations,
            metadata: {
                method: "interest-matching",
                total: recommendations.length,
                duration
            }
        });

    } catch (error) {

        logger.errorWithStack("Event recommendations controller error", error);

        res.status(500).json({
            success: false,
            error: "Failed to get event recommendations"
        });
    }
};



/**
 * ============================
 * CLUB RECOMMENDATIONS
 * ============================
 */
exports.getClubRecommendations = async (req, res) => {
    const startTime = Date.now();

    try {

        if (!req.user) {
            return res.status(401).json({
                success: false,
                error: "User not authenticated"
            });
        }

        const userId = req.userId;
        const limitNum = Math.min(parseInt(req.query.limit) || 5, 20);

        logger.info(`📥 Club recommendations requested for user ${userId}`);

        const clubs = await Club.find({ status: "active" })
            .select("name category description tags logoUrl memberCount")
            .lean();

        if (!clubs.length) {
            return res.json({
                success: true,
                data: [],
                message: "No clubs available"
            });
        }

        const recommendations = recommendationService.getClubRecommendations(
            req.user,
            clubs,
            limitNum
        );

        const duration = Date.now() - startTime;

        logger.info(`✅ Generated ${recommendations.length} club recommendations for ${userId} in ${duration}ms`);

        res.json({
            success: true,
            data: recommendations,
            metadata: {
                method: "interest-matching",
                total: recommendations.length,
                duration
            }
        });

    } catch (error) {

        logger.errorWithStack("Club recommendations controller error", error);

        res.status(500).json({
            success: false,
            error: "Failed to get club recommendations"
        });
    }
};



/**
 * ============================
 * TRENDING EVENTS
 * ============================
 */
exports.getTrendingEvents = async (req, res) => {
    try {

        const limitNum = Math.min(parseInt(req.query.limit) || 5, 20);

        logger.info("📥 Trending events requested");

        const events = await Event.find({
            startDate: { $gt: new Date() },
            status: "published"
        })
        .select("title startDate viewCount club")
        .populate("club", "name")
        .sort({ viewCount: -1, startDate: 1 })
        .limit(limitNum)
        .lean();

        res.json({
            success: true,
            data: events,
            metadata: {
                method: "popularity",
                total: events.length
            }
        });

    } catch (error) {

        logger.errorWithStack("Trending events controller error", error);

        res.status(500).json({
            success: false,
            error: "Failed to fetch trending events"
        });
    }
};



/**
 * ============================
 * GEMINI: EVENT DESCRIPTION
 * ============================
 */
exports.generateEventDescription = async (req, res) => {

    try {

        const { title, type, keywords, clubName, additionalDetails } = req.body;

        if (!title) {
            return res.status(400).json({
                success: false,
                error: "Event title is required"
            });
        }

        // keywords are optional — use title/type as fallback
        const safeKeywords = (keywords && keywords.length > 0) ? keywords : [type || 'event', title];

        logger.info(`📝 Generating AI description for event: ${title}`);

        const description = await geminiService.generateEventDescription({
            title,
            type: type || "event",
            keywords: Array.isArray(safeKeywords) ? safeKeywords : [safeKeywords],
            clubName: clubName || req.user?.name || "Club",
            additionalDetails: additionalDetails || ""
        });

        res.json({
            success: true,
            data: { description },
            metadata: {
                model: "gemini-2.0-flash",
                generatedAt: new Date().toISOString()
            }
        });

    } catch (error) {

        logger.errorWithStack("AI description generation failed", error);

        res.json({
            success: true,
            data: {
                description: `Join us for an exciting ${req.body.type || "event"} titled "${req.body.title}". Stay tuned for more details!`
            },
            metadata: {
                method: "fallback"
            }
        });
    }
};



/**
 * ============================
 * GEMINI: FAQ CHATBOT
 * ============================
 */
exports.answerFAQ = async (req, res) => {

    try {

        const { question } = req.body;

        if (!question) {
            return res.status(400).json({
                success: false,
                error: "Question is required"
            });
        }

        if (question.length < 3 || question.length > 500) {
            return res.status(400).json({
                success: false,
                error: "Invalid question length"
            });
        }

        logger.info(`❓ FAQ received: ${question.substring(0, 80)}`);

        const answer = await geminiService.chatbot(question);

        res.json({
            success: true,
            data: { answer },
            metadata: {
                model: "gemini-2.0-flash",
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {

        logger.errorWithStack("FAQ chatbot error", error);

        res.json({
            success: true,
            data: {
                answer: "I'm unable to answer that right now. Please check the FAQ page or contact support."
            },
            metadata: {
                method: "fallback"
            }
        });
    }
};



/**
 * ============================
 * GEMINI: SENTIMENT ANALYSIS
 * ============================
 */
exports.analyzeSentiment = async (req, res) => {

    try {

        const { text } = req.body;

        if (!text) {
            return res.status(400).json({
                success: false,
                error: "Text is required"
            });
        }

        if (text.length < 5 || text.length > 1000) {
            return res.status(400).json({
                success: false,
                error: "Text length must be between 5 and 1000 characters"
            });
        }

        logger.info(`📊 Running sentiment analysis (${text.length} chars)`);

        const sentiment = await geminiService.analyzeSentiment(text);

        res.json({
            success: true,
            data: sentiment,
            metadata: {
                model: "gemini-2.0-flash",
                timestamp: new Date().toISOString()
            }
        });

    } catch (error) {

        logger.errorWithStack("Sentiment analysis controller error", error);

        res.json({
            success: true,
            data: {
                sentiment: "neutral",
                confidence: 0.5,
                reason: "Analysis failed — fallback neutral sentiment",
                keyPhrases: [],
                suggestions: []
            },
            metadata: {
                method: "fallback"
            }
        });
    }
};