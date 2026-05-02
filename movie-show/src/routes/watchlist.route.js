import express from "express";
import {
    addToWatchlist,
    getWatchlist,
    removeFromWatchlist,
    clearWatchlist,
} from "../controllers/watchlist.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getWatchlist);
router.post("/add", addToWatchlist);
router.delete("/remove/:contentId", removeFromWatchlist);
router.delete("/clear", clearWatchlist);

export default router;
