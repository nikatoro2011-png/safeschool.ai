const mongoose = require("mongoose");

const REPORT_CATEGORIES = ["verbal", "physical", "social", "cyber", "other"];
const REPORT_STATUSES = ["Pending", "In Review", "Resolved"];

const reportSchema = new mongoose.Schema({
    // ავტორი — მხოლოდ სახელით გაგზავნილი რეპორტისთვის (ანონიმური არ უკავშირდება ანგარიშს)
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    name: {
        type: String,
        default: "",
        trim: true,
        maxlength: [100, "სახელი ძალიან გრძელია."]
    },

    email: {
        type: String,
        default: "",
        trim: true,
        lowercase: true,
        maxlength: [150, "ელფოსტა ძალიან გრძელია."]
    },

    category: {
        type: String,
        required: [true, "გთხოვ, აირჩიო ბულინგის ტიპი."],
        enum: {
            values: REPORT_CATEGORIES,
            message: "ბულინგის ტიპი არასწორია."
        }
    },

    description: {
        type: String,
        required: [true, "გთხოვ, აღწერე რა მოხდა."],
        minlength: [10, "აღწერა უნდა შეიცავდეს მინიმუმ 10 სიმბოლოს."],
        maxlength: [5000, "აღწერა ძალიან გრძელია (მაქსიმუმ 5000 სიმბოლო)."],
        trim: true
    },

    location: {
        type: String,
        default: "",
        trim: true,
        maxlength: [200, "ადგილმდებარეობა ძალიან გრძელია."]
    },

    anonymous: {
        type: Boolean,
        default: true
    },

    status: {
        type: String,
        enum: {
            values: REPORT_STATUSES,
            message: "სტატუსი არასწორია."
        },
        default: "Pending"
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

reportSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Report", reportSchema);
module.exports.REPORT_CATEGORIES = REPORT_CATEGORIES;
module.exports.REPORT_STATUSES = REPORT_STATUSES;
