import express from "express";
import {
    getWatchHistory,
    updateWatchProgress,
    clearWatchHistory,
    removeFromHistory,
    getContinueWatching,
} from "../controllers/history.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getWatchHistory);
router.get("/continue-watching", getContinueWatching);
router.post("/:contentId/progress", updateWatchProgress);
router.delete("/clear", clearWatchHistory);
router.delete("/:historyId", removeFromHistory);

export default router;