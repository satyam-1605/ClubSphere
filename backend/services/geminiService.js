const { GoogleGenAI } = require("@google/genai");
const logger = require("../utils/logger");

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

// Default model (fast + cheap)
const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";

/**
 * Internal helper to generate text from Gemini
 */
const generateText = async (prompt, temperature = 0.7) => {

    const start = Date.now();

    try {

        const response = await ai.models.generateContent({
            model: MODEL,
            contents: prompt,
            config: {
                temperature: temperature,
                maxOutputTokens: 800,
            }
        });

        const duration = Date.now() - start;

        const text = typeof response.text === 'function' ? response.text() : response.text;

        logger.aiLog("gemini-generate", text?.length || 0, duration);

        return text;

    } catch (error) {

        logger.errorWithStack("Gemini generation failed", error);

        throw new Error("AI service unavailable");

    }
};


/**
 * ================= EVENT DESCRIPTION GENERATOR =================
 * Generates engaging event descriptions for club events
 */
const generateEventDescription = async ({
    title,
    type,
    keywords,
    clubName,
    additionalDetails
}) => {

    const prompt = `
You are an expert copywriter helping a college club create an engaging event description for "Campus Clubs Hub" at Manipal University Jaipur.

## EVENT DETAILS:
- Title: ${title}
- Type: ${type || "event"}
- Keywords/Topics: ${keywords?.join(", ") || "Not specified"}
- Organized by: ${clubName || "A college club"}
- Additional Info: ${additionalDetails || "None provided"}

## TASK:
Write a compelling, professional event description for college students.

## REQUIREMENTS:
- Length: 120-150 words
- Tone: Exciting, professional, and welcoming
- Start with a hook that grabs attention
- Clearly explain what participants will learn or experience
- Highlight 2-3 specific benefits of attending
- Include practical details implicitly (bring laptop, no experience needed, etc.)
- End with a clear call to action
- DO NOT include specific date, time, or venue (these will be added separately)
- DO NOT use placeholders like [Date] or [Time]

## EXAMPLE STYLE:
"Ready to dive into the world of AI? Join us for an hands-on workshop where you'll build your first machine learning model from scratch. No prior experience needed—just your curiosity and laptop! By the end of this session, you'll understand how neural networks work and have a working project to showcase. Spaces are limited, so don't miss out!"

Write the description now:
`;

    return generateText(prompt, 0.8);
};


/**
 * ================= AI CHATBOT =================
 * Answers FAQs about the platform
 */
const chatbot = async (question) => {

    const prompt = `
You are a helpful and friendly assistant for "Campus Clubs Hub" - a college club and event platform at Manipal University Jaipur.

## ABOUT THE PLATFORM:
- Students can discover and join 100+ clubs (technical, cultural, sports, etc.)
- Browse and register for upcoming events with one click
- Get AI-powered personalized event recommendations
- Follow clubs to get notifications about their events
- Club admins can create events and manage members
- College admins oversee the entire platform
- Email notifications for registration confirmations and reminders

## COMMON QUESTIONS & ANSWERS:
Q: How do I register for events?
A: Simply go to the event page and click the "Register" button. You'll receive a confirmation email immediately.

Q: How do I join a club?
A: Visit the club's profile page and click "Join Club". The club admin will approve your request.

Q: When will I get event reminders?
A: You'll receive email reminders 24 hours before and 1 hour before each event you register for.

Q: Can I create my own club?
A: Only club presidents can request new clubs. Contact the college admin for approval.

Q: Is there a mobile app?
A: Currently, we have a mobile-friendly website. A mobile app is planned for the future.

## USER QUESTION:
${question}

## RESPONSE GUIDELINES:
- Answer in 2-3 friendly, helpful sentences
- Be concise but informative
- If you don't know, suggest where they might find the answer (contact support, check FAQ page, etc.)
- Use a warm, enthusiastic tone
- Avoid technical jargon unless necessary

Your answer:
`;

    return generateText(prompt, 0.5);
};


/**
 * ================= SENTIMENT ANALYSIS =================
 * Analyzes sentiment of feedback text
 */
const analyzeSentiment = async (text) => {

    const prompt = `
You are a sentiment analysis system for college event feedback at Manipal University Jaipur.

## FEEDBACK TEXT:
"${text}"

## TASK:
Analyze the sentiment of this feedback and return a JSON object.

## RESPONSE FORMAT (VALID JSON ONLY):
{
  "sentiment": "positive" | "neutral" | "negative",
  "confidence": 0.95,
  "reason": "Brief explanation of why this sentiment was chosen",
  "keyPhrases": ["useful phrase 1", "useful phrase 2"],
  "suggestions": ["suggestion for improvement"] // only if sentiment is negative
}

## EXAMPLES:

Input: "This workshop was amazing! I learned so much and the speaker was fantastic."
Output: {
  "sentiment": "positive",
  "confidence": 0.98,
  "reason": "User expresses enthusiasm and uses positive words like 'amazing', 'learned so much', 'fantastic'",
  "keyPhrases": ["learned so much", "speaker was fantastic"],
  "suggestions": []
}

Input: "The event was too crowded and the AC wasn't working. Very disappointed."
Output: {
  "sentiment": "negative",
  "confidence": 0.95,
  "reason": "User complains about crowding and AC, ends with 'disappointed'",
  "keyPhrases": ["too crowded", "AC wasn't working", "disappointed"],
  "suggestions": ["Limit registrations to avoid overcrowding", "Ensure AC is working before event"]
}

Input: "It was okay, nothing special."
Output: {
  "sentiment": "neutral",
  "confidence": 0.85,
  "reason": "User expresses neutrality with 'okay' and 'nothing special'",
  "keyPhrases": ["okay", "nothing special"],
  "suggestions": []
}

Now analyze the provided feedback and return ONLY the JSON object:
`;

    try {

        const result = await generateText(prompt, 0.2);

        // Extract JSON from response (handles cases where Gemini adds extra text)
        const jsonMatch = result.match(/\{[\s\S]*\}/);

        if (!jsonMatch) {
            logger.warn("Could not parse sentiment analysis JSON, raw response:", result);
            return {
                sentiment: "neutral",
                confidence: 0.5,
                reason: "Unable to determine sentiment",
                keyPhrases: [],
                suggestions: []
            };
        }

        return JSON.parse(jsonMatch[0]);

    } catch (error) {

        logger.errorWithStack("Sentiment analysis failed", error);

        return {
            sentiment: "neutral",
            confidence: 0.5,
            reason: "Analysis failed due to technical error",
            keyPhrases: [],
            suggestions: []
        };
    }
};




module.exports = {
    // Core features
    generateEventDescription,
    chatbot,
    analyzeSentiment,

   
};