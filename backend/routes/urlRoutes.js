const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
    createShortUrl,
    getUserUrls,
    redirectUrl
} = require("../controllers/urlController");

// Create Short URL - Protected
router.post("/", authMiddleware, createShortUrl);

// Get user's URLs - Protected
router.get("/", authMiddleware, getUserUrls);

// Redirect Short URL - Public
router.get("/:shortCode", redirectUrl);

module.exports = router;