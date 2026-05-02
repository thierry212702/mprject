import express from "express";
import {
    getDashboardStats,
    getUsers,
    updateUser,
    deleteUser,
    getAdminContents,
    toggleContentStatus,
    toggleFeatured,
    toggleTrending,
    getAnalytics,
    createContent,
    updateContent,
    deleteContent,
    getContentById
} from "../controllers/admin.controller.js";
import { protectRoute, isAdmin } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protectRoute, isAdmin);

// Dashboard & Analytics
router.get("/dashboard", getDashboardStats);
router.get("/analytics", getAnalytics);

// User management
router.get("/users", getUsers);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);

// Content management - FULL CRUD
router.get("/contents", getAdminContents);
router.get("/contents/:id", getContentById);
router.post("/contents", createContent);
router.put("/contents/:id", updateContent);
router.patch("/contents/:id", updateContent);
router.delete("/contents/:id", deleteContent);

// Content toggles
router.put("/contents/:id/toggle-status", toggleContentStatus);
router.put("/contents/:id/toggle-featured", toggleFeatured);
router.put("/contents/:id/toggle-trending", toggleTrending);

export default router;