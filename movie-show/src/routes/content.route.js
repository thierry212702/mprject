import express from "express";
import {
    createContent,
    getContents,
    getContentById,
    updateContent,
    deleteContent,
    addReview,
    getFeaturedContents,
    getTrendingContents,
    getRecommendedContents,
    getContentStream,
    incrementView,
} from "../controllers/content.controller.js";
import { protectRoute, isContentManager, checkSubscription } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getContents);
router.get("/featured", getFeaturedContents);
router.get("/trending", getTrendingContents);
router.get("/:id", getContentById);
router.post("/:id/view", incrementView);

// Protected routes
router.get("/:id/stream", protectRoute, checkSubscription("basic"), getContentStream);
router.get("/recommended/for-me", protectRoute, getRecommendedContents);
router.post("/:id/reviews", protectRoute, addReview);

// Admin/Content Manager routes
router.post("/", protectRoute, isContentManager, createContent);
router.put("/:id", protectRoute, isContentManager, updateContent);
router.patch("/:id", protectRoute, isContentManager, updateContent);
router.delete("/:id", protectRoute, isContentManager, deleteContent);

export default router;