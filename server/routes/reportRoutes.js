const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Report = require("../models/Report");
const { REPORT_STATUSES } = require("../models/Report");
const { protect, optionalAuth, adminOnly } = require("../middleware/authMiddleware");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function cleanText(value) {
    return typeof value === "string" ? value.trim() : "";
}

function isOwner(report, user) {
    return Boolean(report.user) && report.user.toString() === user._id.toString();
}

function isAdmin(user) {
    return user.role === "admin";
}

// საერთო Error Handler მარშრუტებისთვის
function handleError(res, error, fallbackMessage = "სერვერის შეცდომა. სცადე მოგვიანებით.") {
    if (error.name === "ValidationError") {
        const firstError = Object.values(error.errors)[0];
        return res.status(400).json({ message: firstError.message });
    }

    if (error.name === "CastError") {
        return res.status(400).json({ message: "არასწორი ID ფორმატი." });
    }

    console.error("Report route error:", error);
    return res.status(500).json({ message: fallbackMessage });
}

// ამოიღებს მხოლოდ ნებადართულ ველებს req.body-დან (დაცვა არასასურველი ველებისგან, მაგ. status/user)
function pickReportFields(body = {}) {
    const anonymous = body.anonymous !== false;

    return {
        anonymous,
        category: cleanText(body.category),
        description: cleanText(body.description),
        location: cleanText(body.location),
        name: anonymous ? "" : cleanText(body.name),
        email: anonymous ? "" : cleanText(body.email).toLowerCase()
    };
}

// ამოწმებს რეპორტის ველებს და აბრუნებს შეცდომის ტექსტს ან null-ს
function validateReportFields(fields) {
    if (!fields.category) {
        return "გთხოვ, აირჩიო ბულინგის ტიპი.";
    }

    if (!fields.description) {
        return "გთხოვ, აღწერე რა მოხდა.";
    }

    if (fields.description.length < 10) {
        return "აღწერა უნდა შეიცავდეს მინიმუმ 10 სიმბოლოს.";
    }

    if (!fields.anonymous && !fields.name) {
        return "გთხოვ, მიუთითე შენი სახელი.";
    }

    if (!fields.anonymous && fields.email && !EMAIL_REGEX.test(fields.email)) {
        return "გთხოვ, მიუთითე სწორი ელფოსტა.";
    }

    return null;
}

// CREATE — ახალი Report-ის დამატება
// ხელმისაწვდომია ყველასთვის (ანონიმური მიმართვისთვის), მაგრამ თუ ავტორიზებული
// მომხმარებელი სახელით აგზავნის, რეპორტი მის ანგარიშს მიება.
router.post("/", optionalAuth, async (req, res) => {
    try {
        const fields = pickReportFields(req.body);

        const validationMessage = validateReportFields(fields);

        if (validationMessage) {
            return res.status(400).json({ message: validationMessage });
        }

        const newReport = await Report.create({
            ...fields,
            // ანონიმური რეპორტი ანგარიშს არ უკავშირდება — ანონიმურობა რეალურია
            user: !fields.anonymous && req.user ? req.user._id : null
        });

        res.status(201).json({
            message: "შეტყობინება წარმატებით გაიგზავნა!",
            report: newReport
        });
    } catch (error) {
        handleError(res, error);
    }
});

// READ — მიმდინარე მომხმარებლის რეპორტები (მხოლოდ ავტორიზებული)
router.get("/my", protect, async (req, res) => {
    try {
        const reports = await Report.find({ user: req.user._id }).sort({ createdAt: -1 });

        res.status(200).json({
            count: reports.length,
            reports
        });
    } catch (error) {
        handleError(res, error);
    }
});

// READ — ყველა რეპორტი (მხოლოდ ადმინისტრატორი)
router.get("/", protect, adminOnly, async (req, res) => {
    try {
        const reports = await Report.find()
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: reports.length,
            reports
        });
    } catch (error) {
        handleError(res, error);
    }
});

// READ — ერთი რეპორტი (მფლობელი ან ადმინისტრატორი)
router.get("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "არასწორი ID ფორმატი." });
        }

        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ message: "რეპორტი ვერ მოიძებნა." });
        }

        if (!isOwner(report, req.user) && !isAdmin(req.user)) {
            return res.status(403).json({
                message: "ამ რეპორტის ნახვის უფლება არ გაქვს."
            });
        }

        res.status(200).json({ report });
    } catch (error) {
        handleError(res, error);
    }
});

// UPDATE — რეპორტის განახლება (მფლობელი ან ადმინისტრატორი; status-ს მხოლოდ ადმინი ცვლის)
router.put("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "არასწორი ID ფორმატი." });
        }

        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ message: "რეპორტი ვერ მოიძებნა." });
        }

        const owner = isOwner(report, req.user);
        const admin = isAdmin(req.user);

        if (!owner && !admin) {
            return res.status(403).json({
                message: "ამ რეპორტის შეცვლის უფლება არ გაქვს."
            });
        }

        const body = req.body || {};

        if (body.status !== undefined) {
            if (!admin) {
                return res.status(403).json({
                    message: "სტატუსის შეცვლა მხოლოდ ადმინისტრატორს შეუძლია."
                });
            }

            if (!REPORT_STATUSES.includes(body.status)) {
                return res.status(400).json({ message: "სტატუსი არასწორია." });
            }
        }

        const anonymous = body.anonymous !== undefined ? body.anonymous !== false : report.anonymous;

        const nextFields = {
            anonymous,
            category: body.category !== undefined ? cleanText(body.category) : report.category,
            description: body.description !== undefined ? cleanText(body.description) : report.description,
            location: body.location !== undefined ? cleanText(body.location) : report.location,
            name: anonymous
                ? ""
                : body.name !== undefined
                    ? cleanText(body.name)
                    : report.name,
            email: anonymous
                ? ""
                : body.email !== undefined
                    ? cleanText(body.email).toLowerCase()
                    : report.email
        };

        const validationMessage = validateReportFields(nextFields);

        if (validationMessage) {
            return res.status(400).json({ message: validationMessage });
        }

        report.set(nextFields);

        if (body.status !== undefined) {
            report.status = body.status;
        }

        await report.save();

        res.status(200).json({
            message: "რეპორტი წარმატებით განახლდა.",
            report
        });
    } catch (error) {
        handleError(res, error);
    }
});

// DELETE — რეპორტის წაშლა (მფლობელი ან ადმინისტრატორი)
router.delete("/:id", protect, async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "არასწორი ID ფორმატი." });
        }

        const report = await Report.findById(req.params.id);

        if (!report) {
            return res.status(404).json({ message: "რეპორტი ვერ მოიძებნა." });
        }

        if (!isOwner(report, req.user) && !isAdmin(req.user)) {
            return res.status(403).json({
                message: "ამ რეპორტის წაშლის უფლება არ გაქვს."
            });
        }

        await report.deleteOne();

        res.status(200).json({
            message: "რეპორტი წარმატებით წაიშალა."
        });
    } catch (error) {
        handleError(res, error);
    }
});

module.exports = router;
