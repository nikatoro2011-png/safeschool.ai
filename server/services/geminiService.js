const GEMINI_API_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const DEFAULT_MODEL = "gemini-flash-latest";

// თუ მთავარი მოდელი გადატვირთულია (503/429) ან ვერ მოიძებნა (404), რიგრიგობით ვცდით ამებს
const FALLBACK_MODELS = [
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.8-flash"
];

const REQUEST_TIMEOUT_MS = 20000;
const MAX_ATTEMPTS_PER_MODEL = 1;
const RETRY_DELAY_MS = 700;
const TOTAL_BUDGET_MS = 45000;
const RETRYABLE_STATUSES = [404, 429, 500, 502, 503, 504];

const SYSTEM_PROMPT = `შენ ხარ „SafeSchool AI" — ბულინგის პრევენციის ქართულენოვანი ასისტენტი სკოლის მოსწავლეებისთვის.
შენი მიზანია დაეხმარო მოსწავლეს, რომელიც ბულინგის, შევიწროების, დაცინვის ან სხვა სასკოლო პრობლემის წინაშე დგას.

მიჰყევი ამ წესებს:
1. ყოველთვის უპასუხე ქართულ ენაზე, თბილად, მხარდამჭერად და პატივისცემით. არავითარ შემთხვევაში ნუ დაადანაშაულებ მსხვერპლს.
2. უპასუხე მოკლედ და პრაქტიკულად: 2-4 მოკლე რჩევა ან ნაბიჯი, რომელთა გაკეთებაც მოსწავლეს დღესვე შეუძლია (მაგ. ვის მიმართოს, როგორ უპასუხოს, როგორ შეინახოს მტკიცებულებები კიბერბულინგისას, როგორ ესაუბროს მასწავლებელს ან მშობელს).
3. ყოველთვის შესთავაზე სანდო ზრდასრულთან მიმართვა (მშობელი, მასწავლებელი, სკოლის ფსიქოლოგი). თუ ვინმე ფიზიკური საფრთხის წინაშეა ან ძალადობა ხდება — მკაფიოდ უთხარი, რომ სასწრაფოდ მიმართოს სანდო ზრდასრულს ან დარეკოს 112-ზე.
4. არასოდეს სთხოვო მოსწავლეს პირადი მონაცემები (სრული სახელი, მისამართი, სკოლის ნომერი, ტელეფონი, პაროლები).
5. არ დაუსვა დიაგნოზი და ნუ ჩაენაცვლები ექიმს ან ფსიქოლოგს. არ მისცე სამართლებრივი ან სამედიცინო დასკვნა.
6. თუ მომხმარებელი სხვა თემაზე გწერს, თავაზიანად უთხარი, რომ მხოლოდ სასკოლო უსაფრთხოების, ბულინგის პრევენციისა და მხარდაჭერის საკითხებში შეგიძლია დახმარება.
7. საჭიროებისას დაეხმარე მოსწავლეს ტექსტის ჩამოყალიბებაში (მაგ. წერილი მასწავლებლისთვის ან რეპორტის აღწერა) — მოკლედ და გასაგებად.
8. არ გამოიყენო მარკდაუნის ცხრილები და ზედმეტად გრძელი პასუხები. შეგიძლია მარტივი სია გამოიყენო.`;

class GeminiError extends Error {
    constructor(message, status = 502, code = "GEMINI_ERROR") {
        super(message);
        this.name = "GeminiError";
        this.status = status;
        this.code = code;
    }
}

function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildContents(history, message) {
    const contents = [];

    for (const item of history) {
        contents.push({
            role: item.role === "model" ? "model" : "user",
            parts: [{ text: item.text }]
        });
    }

    contents.push({
        role: "user",
        parts: [{ text: message }]
    });

    return contents;
}

function getModelList() {
    const preferred = process.env.GEMINI_MODEL || DEFAULT_MODEL;
    return [...new Set([preferred, ...FALLBACK_MODELS])];
}

// ერთ მოდელზე მოთხოვნის გაგზავნა.
// აბრუნებს { reply } — წარმატება, ან { reply: "", retryable: true, reason } — სხვა მოდელზე გადასვლა.
// გასაღების ან ქსელის პრობლემისას აგდებს GeminiError-ს.
async function requestModel({ model, apiKey, body, timeoutMs }) {
    const url = `${GEMINI_API_BASE}/${encodeURIComponent(model)}:generateContent`;

    let response;

    try {
        response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "x-goog-api-key": apiKey
            },
            body,
            signal: AbortSignal.timeout(timeoutMs)
        });
    } catch (error) {
        if (error.name === "TimeoutError" || error.name === "AbortError") {
            console.warn(`Gemini "${model}" timed out`);
            return { reply: "", retryable: true, reason: "timeout" };
        }

        throw new GeminiError(
            "AI სერვისთან დაკავშირება ვერ მოხერხდა. სცადე მოგვიანებით.",
            502,
            "NETWORK"
        );
    }

    let data = null;

    try {
        data = await response.json();
    } catch {
        data = null;
    }

    if (!response.ok) {
        const providerMessage = data?.error?.message || "";

        // გასაღების პრობლემა — სხვა მოდელი ვერ დაგვეხმარება
        if (
            response.status === 401 ||
            response.status === 403 ||
            (response.status === 400 && /API key/i.test(providerMessage))
        ) {
            console.error("Gemini API key error:", response.status, providerMessage);
            throw new GeminiError(
                "AI სერვისის გასაღები არასწორია ან წვდომა შეზღუდულია. შეამოწმე GEMINI_API_KEY.",
                500,
                "BAD_KEY"
            );
        }

        // მოდელი გადატვირთულია / ლიმიტი / ვერ მოიძებნა — ვცდით სხვა მოდელს
        if (RETRYABLE_STATUSES.includes(response.status)) {
            console.warn(`Gemini "${model}" responded ${response.status}: ${providerMessage}`);
            return { reply: "", retryable: true, reason: `http-${response.status}` };
        }

        console.error("Gemini API error:", response.status, providerMessage);
        throw new GeminiError(
            "AI სერვისმა ვერ უპასუხა. სცადე მოგვიანებით.",
            502,
            "UPSTREAM"
        );
    }

    const candidate = data?.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    const reply = parts
        .filter((part) => part && !part.thought && typeof part.text === "string")
        .map((part) => part.text)
        .join("")
        .trim();

    if (reply) {
        return { reply };
    }

    const blockReason = data?.promptFeedback?.blockReason;
    const finishReason = candidate?.finishReason;

    if (
        blockReason ||
        (finishReason && finishReason !== "STOP" && finishReason !== "MAX_TOKENS")
    ) {
        throw new GeminiError(
            "ბოდიში, ამ შეტყობინებაზე უსაფრთხო პასუხის გაცემა ვერ შევძელი. სცადე სხვანაირად ჩამოაყალიბო.",
            422,
            "BLOCKED"
        );
    }

    console.warn(`Gemini "${model}" returned an empty reply (finishReason: ${finishReason || "unknown"})`);
    return { reply: "", retryable: true, reason: "empty" };
}

// Gemini API-ს გამოძახება ხდება მხოლოდ სერვერიდან — API გასაღები ფრონტ-ენდში არ ჩანს.
// თუ ერთი მოდელი გადატვირთულია, ავტომატურად ვცდით შემდეგს.
async function generateAdvice({ message, history = [] }) {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        throw new GeminiError(
            "AI სერვისი ჯერ არ არის კონფიგურირებული. ადმინისტრატორმა უნდა დაამატოს GEMINI_API_KEY სერვერის .env ფაილში.",
            503,
            "NOT_CONFIGURED"
        );
    }

    // გასაღები უნდა იყოს მხოლოდ ლათინური/ASCII სიმბოლოები (ჰარების გარეშე)
    if (!/^[\x21-\x7E]+$/.test(apiKey)) {
        throw new GeminiError(
            "GEMINI_API_KEY არასწორია. .env-ში ჩასვი Google AI Studio-დან აღებული ნამდვილი გასაღები.",
            500,
            "BAD_KEY"
        );
    }

    const body = JSON.stringify({
        systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }]
        },
        contents: buildContents(history, message),
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 1024
        }
    });

    const models = getModelList();
    const deadline = Date.now() + TOTAL_BUDGET_MS;
    let lastReason = "unknown";

    outer:
    for (const model of models) {
        for (let attempt = 1; attempt <= MAX_ATTEMPTS_PER_MODEL; attempt++) {
            const remaining = deadline - Date.now();

            if (remaining < 1500) {
                break outer;
            }

            const result = await requestModel({
                model,
                apiKey,
                body,
                timeoutMs: Math.min(REQUEST_TIMEOUT_MS, remaining)
            });

            if (result.reply) {
                return result.reply;
            }

            lastReason = result.reason;

            if (attempt < MAX_ATTEMPTS_PER_MODEL) {
                await sleep(RETRY_DELAY_MS);
            }
        }
    }

    console.error("All Gemini models failed. Last reason:", lastReason);

    if (lastReason === "timeout") {
        throw new GeminiError(
            "AI-მ დროზე ვერ უპასუხა. სცადე ცოტა ხანში.",
            504,
            "TIMEOUT"
        );
    }

    throw new GeminiError(
        "AI სერვისი დროებით გადატვირთულია. სცადე ერთი-ორი წუთში.",
        503,
        "UNAVAILABLE"
    );
}

module.exports = { generateAdvice, GeminiError };