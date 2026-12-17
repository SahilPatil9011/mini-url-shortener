
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");

const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const urlRoutes = require("./routes/urlRoutes");
const authMiddleware = require("./middleware/authMiddleware");
const { redirectUrl } = require("./controllers/urlController");

const app = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: process.env.FRONTEND_URL,
        credentials: true
    })
);

// Parse JSON request bodies
app.use(express.json());

// Health check route
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Mini URL Shortener API is running"
    });
});

// JWT authentication test route
app.get("/api/test-auth", authMiddleware, (req, res) => {
    res.status(200).json({
        success: true,
        message: "JWT Authentication successful",
        userId: req.user.id
    });
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Protected URL routes
app.use("/api/urls", urlRoutes);

// Public short URL redirect route
app.get("/:shortCode", redirectUrl);

// Start server after successful database connection
const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
