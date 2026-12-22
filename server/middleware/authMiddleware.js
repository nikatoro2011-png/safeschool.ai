const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ამოიღებს მომხმარებელს Authorization: Bearer <token> ჰედერიდან.
// აბრუნებს { user } ან { error }, სადაც error არის: "missing" | "expired" | "invalid" | "config"
async function getUserFromRequest(req) {
    if (!process.env.JWT_SECRET) {
        return { error: "config" };
    }

    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
        return { error: "missing" };
    }

    const token = authHeader.slice(7).trim();

    if (!token) {
        return { error: "missing" };
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).select("-password");

        if (!user) {
            return { error: "invalid" };
        }

        return { user };
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return { error: "expired" };
        }

        return { error: "invalid" };
    }
}

const AUTH_ERROR_MESSAGES = {
    missing: "ავტორიზაცია საჭიროა. გთხოვ, გაიარე შესვლა.",
    expired: "სესიის ვადა ამოიწურა. გთხოვ, ხელახლა გაიარე შესვლა.",
    invalid: "ტოკენი არასწორია. გთხოვ, ხელახლა გაიარე შესვლა.",
    config: "სერვერის კონფიგურაცია არასწორია."
};

// დაცული მარშრუტებისთვის — მხოლოდ ავტორიზებული მომხმარებელი
async function protect(req, res, next) {
    try {
        const { user, error } = await getUserFromRequest(req);

        if (error) {
            const status = error === "config" ? 500 : 401;
            return res.status(status).json({ message: AUTH_ERROR_MESSAGES[error] });
        }

        req.user = user;
        next();
    } catch (error) {
        console.error("Auth middleware error:", error);
        res.status(500).json({
            message: "ავტორიზაციის შემოწმებისას მოხდა შეცდომა."
        });
    }
}

// არასავალდებულო ავტორიზაცია — თუ ტოკენი სწორია, req.user-ს ავსებს;
// თუ ტოკენი არ არის ან არასწორია, მოთხოვნა მაინც გადადის შემდეგზე (როგორც ანონიმური).
async function optionalAuth(req, res, next) {
    try {
        const { user } = await getUserFromRequest(req);

        if (user) {
            req.user = user;
        }

        next();
    } catch (error) {
        next();
    }
}

// მხოლოდ ადმინისტრატორისთვის — გამოიყენება protect-ის შემდეგ
function adminOnly(req, res, next) {
    if (!req.user || req.user.role !== "admin") {
        return res.status(403).json({
            message: "ამ მოქმედებისთვის საჭიროა ადმინისტრატორის უფლება."
        });
    }

    next();
}

module.exports = { protect, optionalAuth, adminOnly };
