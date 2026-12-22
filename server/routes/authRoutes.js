const express = require("express");
const router = express.Router();

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ტოკენისა და მომხმარებლის ობიექტის საერთო ფორმატი რეგისტრაციისა და შესვლისთვის
function createToken(user) {
    return jwt.sign(
        {
            id: user._id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
}

function publicUser(user) {
    return {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
    };
}

// REGISTER
router.post("/register", async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        if (
            typeof name !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string" ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "ყველა ველის შევსება აუცილებელია."
            });
        }

        const cleanName = name.trim();
        const cleanEmail = email.toLowerCase().trim();

        if (cleanName.length < 2) {
            return res.status(400).json({
                message: "სახელი უნდა შედგებოდეს მინიმუმ 2 სიმბოლოსგან."
            });
        }

        if (!EMAIL_REGEX.test(cleanEmail)) {
            return res.status(400).json({
                message: "გთხოვ, მიუთითე სწორი ელფოსტა."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "პაროლი მინიმუმ 8 სიმბოლო უნდა იყოს."
            });
        }

        const existingUser = await User.findOne({ email: cleanEmail });

        if (existingUser) {
            return res.status(409).json({
                message: "ეს ელფოსტა უკვე რეგისტრირებულია."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: hashedPassword
        });

        res.status(201).json({
            message: "რეგისტრაცია წარმატებულია!",
            token: createToken(newUser),
            user: publicUser(newUser)
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "ეს ელფოსტა უკვე რეგისტრირებულია."
            });
        }

        console.error("Register error:", error);
        res.status(500).json({
            message: "რეგისტრაციისას მოხდა შეცდომა. სცადე მოგვიანებით."
        });
    }
});

// LOGIN
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                message: "შეავსე ყველა ველი."
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (!user) {
            return res.status(401).json({
                message: "ელფოსტა ან პაროლი არასწორია."
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "ელფოსტა ან პაროლი არასწორია."
            });
        }

        res.status(200).json({
            message: "ავტორიზაცია წარმატებულია!",
            token: createToken(user),
            user: publicUser(user)
        });
    } catch (error) {
        console.error("Login error:", error);
        res.status(500).json({
            message: "შესვლისას მოხდა შეცდომა. სცადე მოგვიანებით."
        });
    }
});

// ME — მიმდინარე ავტორიზებული მომხმარებელი (დაცული მარშრუტი)
router.get("/me", protect, (req, res) => {
    res.status(200).json({
        user: {
            ...publicUser(req.user),
            createdAt: req.user.createdAt
        }
    });
});

module.exports = router;
