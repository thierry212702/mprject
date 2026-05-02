import Playlist from "../models/playlist.model.js";
import Content from "../models/content.model.js";

export const createPlaylist = async (req, res) => {
    try {
        const { name, description, isPublic, thumbnail, tags } = req.body;

        if (!name) {
            return res.status(400).json({ message: "Playlist name is required" });
        }

        const playlist = new Playlist({
            name,
            description,
            user: req.user._id,
            isPublic: isPublic || false,
            thumbnail,
            tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
        });

        await playlist.save();

        res.status(201).json({
            message: "Playlist created successfully",
            playlist,
        });
    } catch (error) {
        console.log("Error in createPlaylist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getPlaylists = async (req, res) => {
    try {
        const { page = 1, limit = 10, userId, isPublic } = req.query;

        const query = {};
        if (userId) {
            query.user = userId;
        } else {
            query.user = req.user._id;
        }
        if (isPublic !== undefined) {
            query.isPublic = isPublic === "true";
        }

        const playlists = await Playlist.find(query)
            .populate("user", "fullName profilePic")
            .populate("contents.content", "title poster type")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Playlist.countDocuments(query);

        res.status(200).json({
            playlists,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page),
            totalPlaylists: total,
        });
    } catch (error) {
        console.log("Error in getPlaylists:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const getPlaylistById = async (req, res) => {
    try {
        const playlist = await Playlist.findById(req.params.id)
            .populate("user", "fullName profilePic")
            .populate("contents.content", "title poster backdrop type duration rating")
            .populate("likes", "fullName profilePic");

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        // Check if playlist is public or belongs to user
        if (!playlist.isPublic && playlist.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to view this playlist" });
        }

        res.status(200).json(playlist);
    } catch (error) {
        console.log("Error in getPlaylistById:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const addToPlaylist = async (req, res) => {
    try {
        const { playlistId } = req.params;
        const { contentId } = req.body;

        const playlist = await Playlist.findById(playlistId);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        // Check authorization
        if (playlist.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to modify this playlist" });
        }

        const content = await Content.findById(contentId);
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        // Check if already in playlist
        const alreadyAdded = playlist.contents.find(
            item => item.content.toString() === contentId
        );

        if (alreadyAdded) {
            return res.status(400).json({ message: "Content already in playlist" });
        }

        playlist.contents.push({
            content: contentId,
            order: playlist.contents.length,
        });

        await playlist.save();

        res.status(200).json({
            message: "Added to playlist",
            playlist,
        });
    } catch (error) {
        console.log("Error in addToPlaylist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const removeFromPlaylist = async (req, res) => {
    try {
        const { playlistId, contentId } = req.params;

        const playlist = await Playlist.findById(playlistId);
        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to modify this playlist" });
        }

        playlist.contents = playlist.contents.filter(
            item => item.content.toString() !== contentId
        );

        // Update order
        playlist.contents.forEach((item, index) => {
            item.order = index;
        });

        await playlist.save();

        res.status(200).json({
            message: "Removed from playlist",
            playlist,
        });
    } catch (error) {
        console.log("Error in removeFromPlaylist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const updatePlaylist = async (req, res) => {
    try {
        const playlist = await Playlist.findById(req.params.id);

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to update this playlist" });
        }

        const updatedPlaylist = await Playlist.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            message: "Playlist updated successfully",
            playlist: updatedPlaylist,
        });
    } catch (error) {
        console.log("Error in updatePlaylist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const deletePlaylist = async (req, res) => {
    try {
        const playlist = await Playlist.findById(req.params.id);

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        if (playlist.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized to delete this playlist" });
        }

        await Playlist.findByIdAndDelete(req.params.id);

        res.status(200).json({ message: "Playlist deleted successfully" });
    } catch (error) {
        console.log("Error in deletePlaylist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const likePlaylist = async (req, res) => {
    try {
        const playlist = await Playlist.findById(req.params.id);

        if (!playlist) {
            return res.status(404).json({ message: "Playlist not found" });
        }

        const userId = req.user._id;

        // Check if already liked
        const alreadyLiked = playlist.likes.includes(userId);

        if (alreadyLiked) {
            playlist.likes.pull(userId);
        } else {
            playlist.likes.push(userId);
        }

        await playlist.save();

        res.status(200).json({
            message: alreadyLiked ? "Playlist unliked" : "Playlist liked",
            likes: playlist.likes.length,
        });
    } catch (error) {
        console.log("Error in likePlaylist:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};