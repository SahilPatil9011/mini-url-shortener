
const mongoose = require("mongoose");

const urlSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        originalUrl: {
            type: String,
            required: true,
            trim: true
        },

        shortCode: {
            type: String,
            required: true,
            unique: true
        },

        clicks: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

// Prevent the same user from saving the same original URL twice
urlSchema.index(
    { user: 1, originalUrl: 1 },
    { unique: true }
);

// Improve user-specific URL listing and sorting
urlSchema.index({ user: 1, createdAt: -1 });

const Url = mongoose.model("Url", urlSchema);

module.exports = Url;
