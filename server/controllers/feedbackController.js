import { GoogleGenAI } from '@google/genai';
import { appendFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import Feedback from '../models/Feedback.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DEBUG_LOG = join(__dirname, '..', '..', 'debug-26f6df.log');
const agentLog = (payload) => {
    try {
        appendFileSync(DEBUG_LOG, `${JSON.stringify({ sessionId: '26f6df', timestamp: Date.now(), ...payload })}\n`);
    } catch { /* ignore */ }
};

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const SENTIMENT_SYSTEM_PROMPT =
    'You are a sentiment classifier. Analyze the customer feedback comment and respond with exactly one lowercase word: positive, negative, or neutral. Do not include any other text, punctuation, or explanation.';

const POSITIVE_WORDS = ['amazing', 'great', 'excellent', 'love', 'happy', 'satisfied', 'wonderful', 'fantastic', 'best', 'good'];
const NEGATIVE_WORDS = ['terrible', 'awful', 'bad', 'hate', 'disappointed', 'unhappy', 'worst', 'poor', 'horrible', 'disappointing'];

function parseSentimentLabel(raw) {
    const cleaned = (raw || '').trim().toLowerCase();
    if (['positive', 'negative', 'neutral'].includes(cleaned)) {
        return cleaned;
    }
    const match = cleaned.match(/\b(positive|negative|neutral)\b/);
    return match ? match[1] : null;
}

function inferSentimentFromRatingAndText(rating, comment) {
    const text = comment.toLowerCase();
    const hasPositive = POSITIVE_WORDS.some((word) => text.includes(word));
    const hasNegative = NEGATIVE_WORDS.some((word) => text.includes(word));

    if (hasPositive && !hasNegative) return 'positive';
    if (hasNegative && !hasPositive) return 'negative';
    if (rating >= 4) return 'positive';
    if (rating <= 2) return 'negative';
    return 'neutral';
}

async function analyzeSentiment(comment, rating) {
    // #region agent log
    agentLog({ location: 'feedbackController.js:analyzeSentiment', message: 'entry', data: { hasApiKey: !!process.env.GEMINI_API_KEY, keyLength: process.env.GEMINI_API_KEY?.length || 0, rating }, hypothesisId: 'H1' });
    // #endregion
    if (!process.env.GEMINI_API_KEY) {
        const fallback = inferSentimentFromRatingAndText(rating, comment);
        // #region agent log
        agentLog({ location: 'feedbackController.js:analyzeSentiment', message: 'no api key, rating fallback', data: { fallback, rating }, hypothesisId: 'H1', runId: 'post-fix' });
        // #endregion
        return fallback;
    }

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: comment,
            config: {
                systemInstruction: SENTIMENT_SYSTEM_PROMPT,
                temperature: 0,
                maxOutputTokens: 64,
                thinkingConfig: { thinkingBudget: 0 },
            },
        });

        const raw = response.text || '';
        const parsed = parseSentimentLabel(raw);
        const finishReason = response?.candidates?.[0]?.finishReason ?? response?.finishReason ?? 'unknown';
        // #region agent log
        agentLog({ location: 'feedbackController.js:analyzeSentiment', message: 'gemini response', data: { raw, parsed, rawLength: raw.length, finishReason }, hypothesisId: 'H2', runId: 'post-fix' });
        // #endregion
        if (parsed) {
            return parsed;
        }
        // #region agent log
        agentLog({ location: 'feedbackController.js:analyzeSentiment', message: 'unmatched raw text, using rating fallback', data: { raw, rating }, hypothesisId: 'H3', runId: 'post-fix' });
        // #endregion
        return inferSentimentFromRatingAndText(rating, comment);
    } catch (error) {
        const fallback = inferSentimentFromRatingAndText(rating, comment);
        // #region agent log
        agentLog({ location: 'feedbackController.js:analyzeSentiment', message: 'gemini error, rating fallback', data: { errorName: error?.name, errorStatus: error?.status, fallback, rating }, hypothesisId: 'H1', runId: 'post-fix' });
        // #endregion
        return fallback;
    }
}

export const createFeedback = async (req, res, next) => {
    try {
        const { rating, comment } = req.body;

        if (!rating || rating < 1 || rating > 5) {
            return res.status(400).json({
                success: false,
                message: 'Rating must be a number between 1 and 5',
            });
        }

        if (!comment || !comment.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Comment is required',
            });
        }

        const sentiment = await analyzeSentiment(comment.trim(), Number(rating));

        const feedback = await Feedback.create({
            customerName: req.user.name,
            customerEmail: req.user.email,
            rating: Number(rating),
            comment: comment.trim(),
            sentiment,
        });

        return res.status(201).json({
            success: true,
            data: feedback,
            message: 'Feedback submitted successfully',
        });
    } catch (error) {
        next(error);
    }
};

export const getAllFeedback = async (req, res, next) => {
    try {
        const feedback = await Feedback.find().sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            data: feedback,
            message: 'Feedback retrieved successfully',
        });
    } catch (error) {
        next(error);
    }
};
