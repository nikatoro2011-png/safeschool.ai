const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const { generateAdvice, GeminiError } = require("../services/geminiService");

const MAX_MESSAGE_LENGTH = 1500;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_ITEM_LENGTH = 3000;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 15;

// მარტივი in-memory Rate Limit — 10 წუთში მაქსიმუმ 15 მოთხოვნა ერთი IP-დან
const requestLog = new Map();

function isRateLimited(key) {
    const now = Date.now();
    const recent = (requestLog.get(key) || []).filter(
        (time) => now - time < RATE_LIMIT_WINDOW_MS
    );

    if (recent.length >= RATE_LIMIT_MAX) {
        requestLog.set(key, recent);
        return true;
    }

    recent.push(now);
    requestLog.set(key, recent);
    return false;
}

// ძველი ჩანაწერების პერიოდული გასუფთავება, რომ Map არ იზარდოს უსასრულოდ
const cleanupTimer = setInterval(() => {
    const now = Date.now();

    for (const [key, times] of requestLog.entries()) {
        const recent = times.filter((time) => now - time < RATE_LIMIT_WINDOW_MS);

        if (recent.length === 0) {
            requestLog.delete(key);
        } else {
            requestLog.set(key, recent);
        }
    }
}, RATE_LIMIT_WINDOW_MS);

cleanupTimer.unref();

// ამოწმებს საუბრის ისტორიას — აბრუნებს გასუფთავებულ მასივს ან null-ს, თუ ფორმატი არასწორია
function validateHistory(history) {
    if (history === undefined) {
        return [];
    }

    if (!Array.isArray(history)) {
        return null;
    }

    const clean = [];

    for (const item of history.slice(-MAX_HISTORY_ITEMS)) {
        if (!item || typeof item !== "object") {
            return null;
        }

        if (item.role !== "user" && item.role !== "model") {
            return null;
        }

        if (typeof item.text !== "string") {
            return null;
        }

        const text = item.text.trim();

        if (!text || text.length > MAX_HISTORY_ITEM_LENGTH) {
            return null;
        }

        clean.push({ role: item.role, text });
    }

    return clean;
}

// POST /api/ai/advice — SafeSchool AI მრჩეველთან საუბარი
// Gemini API გამოძახება ხდება მხოლოდ სერვერზე, GEMINI_API_KEY ფრონტ-ენდში არ ჩანს.
router.post("/advice", async (req, res) => {
    try {
        const { message, history } = req.body || {};

        if (typeof message !== "string" || !message.trim()) {
            return res.status(400).json({
                message: "გთხოვ, დაწერე შენი შეკითხვა ან სიტუაცია."
            });
        }

        const cleanMessage = message.trim();

        if (cleanMessage.length < 2) {
            return res.status(400).json({
                message: "შეტყობინება ძალიან მოკლეა. დაწერე ცოტა მეტი."
            });
        }

        if (cleanMessage.length > MAX_MESSAGE_LENGTH) {
            return res.status(400).json({
                message: `შეტყობინება ძალიან გრძელია (მაქსიმუმ ${MAX_MESSAGE_LENGTH} სიმბოლო).`
            });
        }

        const cleanHistory = validateHistory(history);

        if (cleanHistory === null) {
            return res.status(400).json({
                message: "საუბრის ისტორია არასწორი ფორმატისაა."
            });
        }

        const clientKey = req.ip || req.socket?.remoteAddress || "unknown";

        if (isRateLimited(clientKey)) {
            return res.status(429).json({
                message: "ძალიან ბევრი მოთხოვნა. გთხოვ, დაელოდე რამდენიმე წუთს და სცადე თავიდან."
            });
        }

        const reply = await generateAdvice({
            message: cleanMessage,
            history: cleanHistory
        });

        res.status(200).json({ reply });
    } catch (error) {
        if (error instanceof GeminiError) {
            return res.status(error.status).json({ message: error.message });
        }

        console.error("AI route error:", error);
        res.status(500).json({
            message: "AI მრჩეველთან დაკავშირებისას მოხდა შეცდომა. სცადე მოგვიანებით."
        });
    }
});

module.exports = router;
