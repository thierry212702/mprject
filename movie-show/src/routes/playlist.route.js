import express from "express";
import {
    createPlaylist,
    getPlaylists,
    getPlaylistById,
    addToPlaylist,
    removeFromPlaylist,
    updatePlaylist,
    deletePlaylist,
    likePlaylist,
} from "../controllers/playlist.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protectRoute);

router.get("/", getPlaylists);
router.get("/:id", getPlaylistById);
router.post("/", createPlaylist);
router.post("/:playlistId/add", addToPlaylist);
router.delete("/:playlistId/remove/:contentId", removeFromPlaylist);
router.put("/:id", updatePlaylist);
router.delete("/:id", deletePlaylist);
router.post("/:id/like", likePlaylist);

export default router;