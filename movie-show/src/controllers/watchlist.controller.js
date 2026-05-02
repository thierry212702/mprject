import User from "../models/user.model.js";
import Content from "../models/content.model.js";

export const addToWatchlist = async (req, res) => {
    try {
        const { contentId } = req.body;
        const userId = req.user._id;

        const content = await Content.findById(contentId);
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        const user = await User.findById(userId);

        // Check if already in watchlist
        if (user.watchlist.includes(contentId)) {
            return res.status(400).json({ message: "Content already in watchlist" });
        }

        // Check watchlist limit
        if (user.watchlist.length >= process.env.MAX_WATCHLIST || 100) {
            return res.status(400).json({
                message: "Watchlist limit reached. Please remove some items first."
            });
        }

        user.watchlist.push(contentId);
        await user.save();

        const populatedUser = await User.findById(userId)
            .populate("watchlist", "title poster type rating")
            .select("watchlist");

        res.status(200).json({
            message: "Added to watchlist",
            watchlist: populatedUser.watchlist,
        });
    } catch (error) {
        console.log("Error in addToWatchlist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getWatchlist = async (req, res) => {
    try {
        const userId = req.user._id;

        const user = await User.findById(userId)
            .populate("watchlist", "title poster backdrop type rating genre releaseYear")
            .select("watchlist");

        res.status(200).json(user.watchlist);
    } catch (error) {
        console.log("Error in getWatchlist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const removeFromWatchlist = async (req, res) => {
    try {
        const { contentId } = req.params;
        const userId = req.user._id;

        await User.findByIdAndUpdate(
            userId,
            { $pull: { watchlist: contentId } }
        );

        const user = await User.findById(userId)
            .populate("watchlist", "title poster type rating")
            .select("watchlist");

        res.status(200).json({
            message: "Removed from watchlist",
            watchlist: user.watchlist,
        });
    } catch (error) {
        console.log("Error in removeFromWatchlist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const clearWatchlist = async (req, res) => {
    try {
        const userId = req.user._id;

        await User.findByIdAndUpdate(userId, { watchlist: [] });

        res.status(200).json({ message: "Watchlist cleared successfully" });
    } catch (error) {
        console.log("Error in clearWatchlist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};
