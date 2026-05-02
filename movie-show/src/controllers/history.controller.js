import WatchHistory from "../models/watchHistory.model.js";
import Content from "../models/content.model.js";

export const getWatchHistory = async (req, res) => {
    try {
        const userId = req.user._id;
        const { page = 1, limit = 20, contentType } = req.query;

        const query = { user: userId };
        if (contentType) {
            // We need to join with Content model to filter by type
            const contentIds = await Content.find({ type: contentType }).select("_id");
            query.content = { $in: contentIds.map(c => c._id) };
        }

        const history = await WatchHistory.find(query)
            .populate("content", "title poster type duration")
            .sort({ watchedAt: -1 })
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await WatchHistory.countDocuments(query);

        res.status(200).json({
            history,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page),
            totalItems: total,
        });
    } catch (error) {
        console.log("Error in getWatchHistory:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const updateWatchProgress = async (req, res) => {
    try {
        const { contentId } = req.params;
        const { progress, episode } = req.body;
        const userId = req.user._id;

        const content = await Content.findById(contentId);
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        let history = await WatchHistory.findOne({
            user: userId,
            content: contentId,
            ...(episode && {
                "episode.seasonNumber": episode.seasonNumber,
                "episode.episodeNumber": episode.episodeNumber,
            }),
        });

        if (history) {
            history.progress = progress;
            history.watchedAt = new Date();

            // Check if completed (watched at least 90%)
            const totalDuration = content.duration ? content.duration * 60 : 0;
            if (totalDuration > 0 && progress >= totalDuration * 0.9) {
                history.completed = true;
            }

            await history.save();
        } else {
            history = new WatchHistory({
                user: userId,
                content: contentId,
                episode,
                progress,
                duration: content.duration ? content.duration * 60 : 0,
                watchedAt: new Date(),
            });
            await history.save();
        }

        res.status(200).json({
            message: "Watch progress updated",
            history,
        });
    } catch (error) {
        console.log("Error in updateWatchProgress:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const clearWatchHistory = async (req, res) => {
    try {
        const userId = req.user._id;

        await WatchHistory.deleteMany({ user: userId });

        // Also clear user's watchHistory array
        const User = require("../models/user.model.js").default;
        await User.findByIdAndUpdate(userId, { watchHistory: [] });

        res.status(200).json({ message: "Watch history cleared successfully" });
    } catch (error) {
        console.log("Error in clearWatchHistory:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const removeFromHistory = async (req, res) => {
    try {
        const { historyId } = req.params;
        const userId = req.user._id;

        const history = await WatchHistory.findOneAndDelete({
            _id: historyId,
            user: userId,
        });

        if (!history) {
            return res.status(404).json({ message: "History item not found" });
        }

        res.status(200).json({ message: "Removed from watch history" });
    } catch (error) {
        console.log("Error in removeFromHistory:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getContinueWatching = async (req, res) => {
    try {
        const userId = req.user._id;

        const continueWatching = await WatchHistory.find({
            user: userId,
            completed: false,
            progress: { $gt: 0 },
        })
            .populate("content", "title poster backdrop type duration")
            .sort({ watchedAt: -1 })
            .limit(10);

        res.status(200).json(continueWatching);
    } catch (error) {
        console.log("Error in getContinueWatching:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};