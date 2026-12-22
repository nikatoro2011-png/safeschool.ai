const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const reportRoutes = require("./routes/reportRoutes");
const authRoutes = require("./routes/authRoutes");
const aiRoutes = require("./routes/aiRoutes");

const app = express();

app.set("trust proxy", 1);

app.use(cors());
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected!"))
    .catch((error) => console.log("MongoDB Error:", error));

// Home route
app.get("/", (req, res) => {
    res.send("SafeSchool AI Backend is running!");
});

// Routes
app.use("/api/reports", reportRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/ai", aiRoutes);

// 404 — უცნობი მარშრუტი
app.use((req, res) => {
    res.status(404).json({
        message: "მარშრუტი ვერ მოიძებნა."
    });
});

// გლობალური Error Handler (მაგ. არასწორი JSON)
app.use((error, req, res, next) => {
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({
            message: "მოთხოვნის JSON არასწორია."
        });
    }

    console.error("Server error:", error);
    res.status(error.status || 500).json({
        message: "სერვერის შიდა შეცდომა."
    });
});

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
