const NodeCache = require("node-cache");
const logger = require("../utils/logger");

// Cache with 30-minute TTL
const CACHE_TTL = 1800;
const SHORT_CACHE_TTL = 300;

const recommendationCache = new NodeCache({
    stdTTL: CACHE_TTL,
    checkperiod: 120
});


/**
 * Normalize tags/interests for comparison
 */
const normalize = (arr) => {
    if (!Array.isArray(arr)) return [];
    return arr.map(v => String(v).toLowerCase().trim());
};


/**
 * Interest matching score
 */
const calculateInterestScore = (userInterests = [], itemTags = []) => {
    try {

        const interests = normalize(userInterests);
        const tags = normalize(itemTags);

        if (!interests.length || !tags.length) return 0;

        const interestSet = new Set(interests);

        let score = 0;

        for (const tag of tags) {
            if (interestSet.has(tag)) score++;
        }

        return score;

    } catch (error) {
        logger.error("Interest score calculation failed:", error);
        return 0;
    }
};


/**
 * Event scoring
 */
const calculateEventScore = (event, userInterests) => {

    try {

        const tags = Array.isArray(event.tags) ? event.tags : [];
        const category = event.category ? [event.category] : [];

        const itemTags = [...tags, ...category];

        const interestScore = calculateInterestScore(userInterests, itemTags);

        const popularityScore = Number(event.viewCount) || 0;

        const startDate = event.startDate ? new Date(event.startDate).getTime() : null;

        const recencyScore = startDate ? (Date.now() - startDate) * -1 : 0;

        const score =
            interestScore * 5 +
            popularityScore * 0.01 +
            recencyScore * 0.000001;

        return score;

    } catch (error) {
        logger.error("Event score calculation failed:", error);
        return 0;
    }
};


/**
 * Event Recommendations
 */
const getEventRecommendations = (user, events = [], limit = 5) => {

    try {

        if (!Array.isArray(events) || events.length === 0) return [];

        const validatedLimit = Math.min(Math.max(limit || 5, 1), 50);

        const userId = user?._id;

        const cacheKey = userId
            ? `event_recs_${userId}_${validatedLimit}`
            : null;

        if (cacheKey) {
            const cached = recommendationCache.get(cacheKey);
            if (cached) {
                logger.debug(`Event rec cache hit: ${cacheKey}`);
                return cached;
            }
        }

        const userInterests = Array.isArray(user?.interests) ? user.interests : [];

        // Cold start
        if (!userInterests.length) {

            const trending = getTrendingEvents(events, validatedLimit);

            if (cacheKey) {
                recommendationCache.set(cacheKey, trending, SHORT_CACHE_TTL);
            }

            return trending;
        }

        const scoredEvents = events.map(event => ({
            event,
            score: calculateEventScore(event, userInterests)
        }));

        const recommendations = [...scoredEvents]
            .sort((a, b) => b.score - a.score)
            .slice(0, validatedLimit)
            .map(v => v.event);

        if (cacheKey) {
            recommendationCache.set(cacheKey, recommendations);
        }

        return recommendations;

    } catch (error) {
        logger.error("Event recommendation failed:", error);
        return getTrendingEvents(events, limit);
    }
};


/**
 * Club Recommendations
 */
const getClubRecommendations = (user, clubs = [], limit = 3) => {

    try {

        if (!Array.isArray(clubs) || !clubs.length) return [];

        const validatedLimit = Math.min(Math.max(limit || 3, 1), 20);

        const userId = user?._id;

        const cacheKey = userId
            ? `club_recs_${userId}_${validatedLimit}`
            : null;

        if (cacheKey) {
            const cached = recommendationCache.get(cacheKey);
            if (cached) return cached;
        }

        const userInterests = Array.isArray(user?.interests) ? user.interests : [];

        // Cold start
        if (!userInterests.length) {

            const popular = [...clubs]
                .sort((a, b) => (b.memberCount || 0) - (a.memberCount || 0))
                .slice(0, validatedLimit);

            if (cacheKey) {
                recommendationCache.set(cacheKey, popular, SHORT_CACHE_TTL);
            }

            return popular;
        }

        const scoredClubs = clubs.map(club => {

            const tags = Array.isArray(club.tags) ? club.tags : [];
            const category = club.category ? [club.category] : [];

            const itemTags = [...tags, ...category];

            const interestScore = calculateInterestScore(userInterests, itemTags);

            const popularityScore = Number(club.memberCount) || 0;

            return {
                club,
                score: interestScore * 5 + popularityScore * 0.05
            };
        });

        const recommendations = [...scoredClubs]
            .sort((a, b) => b.score - a.score)
            .slice(0, validatedLimit)
            .map(v => v.club);

        if (cacheKey) {
            recommendationCache.set(cacheKey, recommendations);
        }

        return recommendations;

    } catch (error) {
        logger.error("Club recommendation failed:", error);
        return clubs.slice(0, limit);
    }
};


/**
 * Trending Events
 */
const getTrendingEvents = (events = [], limit = 5) => {

    try {

        if (!Array.isArray(events) || !events.length) return [];

        const validatedLimit = Math.max(limit || 5, 1);

        return [...events]
            .filter(e => e && typeof e === "object")
            .sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))
            .slice(0, validatedLimit);

    } catch (error) {
        logger.error("getTrendingEvents failed:", error);
        return [];
    }
};


/**
 * Newest Events
 */
const getNewestEvents = (events = [], limit = 5) => {

    try {

        if (!Array.isArray(events) || !events.length) return [];

        const validatedLimit = Math.max(limit || 5, 1);

        return [...events]
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
            .slice(0, validatedLimit);

    } catch (error) {
        logger.error("getNewestEvents failed:", error);
        return [];
    }
};


/**
 * Cache cleanup
 */
const clearUserCache = (userId) => {

    try {

        recommendationCache.del(`event_recs_${userId}`);
        recommendationCache.del(`club_recs_${userId}`);

        logger.info(`Recommendation cache cleared for user ${userId}`);

    } catch (error) {
        logger.error("Cache clear failed:", error);
    }
};


module.exports = {
    getEventRecommendations,
    getClubRecommendations,
    getTrendingEvents,
    getNewestEvents,
    clearUserCache
};