import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import compression from "compression";
import rateLimit from "express-rate-limit";

import { connectDB } from "./lib/db.js";
import authRoutes from "./routes/auth.route.js";
import contentRoutes from "./routes/content.route.js";
import watchlistRoutes from "./routes/watchlist.route.js";
import playlistRoutes from "./routes/playlist.route.js";
import historyRoutes from "./routes/history.route.js";
import adminRoutes from "./routes/admin.route.js";

const app = express();
const PORT = process.env.PORT || 5001;

// ============================================
// SIMPLEST CORS - ALLOW EVERYTHING
// ============================================
app.use(cors({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept"],
}));

app.use(compression());

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: "Too many requests from this IP, please try again later.",
});
app.use(limiter);

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// Health check
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "OK",
        timestamp: new Date().toISOString(),
        service: "StreamFlix API",
        version: "1.0.0",
        environment: process.env.NODE_ENV
    });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/content", contentRoutes);
app.use("/api/watchlist", watchlistRoutes);
app.use("/api/playlists", playlistRoutes);
app.use("/api/history", historyRoutes);
app.use("/api/admin", adminRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({ message: "API endpoint not found" });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error("Global error handler:", err.message);
    res.status(err.status || 500).json({
        message: err.message || "Internal server error",
        ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
    });
});

// Start server
const startServer = async () => {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`\n Server is running on PORT: ${PORT}`);
            console.log(` Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(` Health check: http://localhost:${PORT}/api/health`);
            console.log(`📧 Email: ${process.env.EMAIL_USER ? ' Configured' : '❌ Not configured'}`);
            console.log(`🔓 CORS: ALLOWING ALL ORIGINS (origin: true)`);
            console.log(`\n🎬 StreamFlix Backend Ready!\n`);
        });
    } catch (error) {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
};

startServer();