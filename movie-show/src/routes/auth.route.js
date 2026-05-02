import express from "express";
import {
    login,
    logout,
    signup,
    updateProfile,
    checkAuth,
    forgotPassword,
    resetPassword,
    updateSubscription,
} from "../controllers/auth.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.put("/update-profile", protectRoute, updateProfile);
router.put("/update-subscription", protectRoute, updateSubscription);
router.get("/check", protectRoute, checkAuth);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password", resetPassword);

export default router;