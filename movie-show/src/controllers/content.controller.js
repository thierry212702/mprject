import Content from "../models/content.model.js";
import User from "../models/user.model.js";

// ============================================
// CREATE CONTENT
// ============================================
export const createContent = async (req, res) => {
    try {
        const {
            title, description, type, genre, releaseYear, duration,
            directors, cast, maturityRating, poster, backdrop,
            trailerUrl, videoUrl, tags, featured, trending, isActive,
            audioLanguages, imdbRating
        } = req.body;

        if (!title || !description || !type || !releaseYear || !maturityRating) {
            return res.status(400).json({ message: "Required fields are missing" });
        }

        const content = new Content({
            title,
            description,
            type,
            genre: Array.isArray(genre) ? genre : genre ? [genre] : [],
            releaseYear: Number(releaseYear),
            duration: duration ? Number(duration) : null,
            directors: directors ? (Array.isArray(directors) ? directors : [directors]) : [],
            cast: cast ? (Array.isArray(cast) ? cast : cast.split(",").map(c => c.trim())) : [],
            maturityRating,
            poster: poster || "",
            backdrop: backdrop || "",
            trailerUrl: trailerUrl || "",
            videoUrl: videoUrl || "",
            audioLanguages: audioLanguages || ["English"],
            featured: featured === true || featured === "true",
            trending: trending === true || trending === "true",
            isActive: isActive !== false,
            tags: tags ? (Array.isArray(tags) ? tags : tags.split(",").map(t => t.trim())) : [],
            imdbRating: imdbRating ? Number(imdbRating) : null,
            addedBy: req.user._id,
        });

        await content.save();

        res.status(201).json({
            success: true,
            message: "Content created successfully",
            content,
        });
    } catch (error) {
        console.log("Error in createContent:", error.message);
        res.status(500).json({ message: "Internal server error", error: error.message });
    }
};

// ============================================
// GET ALL CONTENTS
// ============================================
export const getContents = async (req, res) => {
    try {
        const { page = 1, limit = 20, type, genre, search, featured, trending } = req.query;
        const query = { isActive: true };

        if (type) query.type = type;
        if (genre) query.genre = genre;
        if (featured === "true") query.featured = true;
        if (trending === "true") query.trending = true;
        if (search) query.$text = { $search: search };

        const contents = await Content.find(query)
            .select("-videoUrl -seasons.episodes.videoUrl")
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(Number(limit));

        const total = await Content.countDocuments(query);

        res.status(200).json({
            success: true,
            contents,
            totalPages: Math.ceil(total / limit),
            currentPage: Number(page),
            totalContents: total,
        });
    } catch (error) {
        console.log("Error in getContents:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// GET SINGLE CONTENT BY ID
// ============================================
export const getContentById = async (req, res) => {
    try {
        const content = await Content.findById(req.params.id)
            .populate("reviews.user", "fullName profilePic")
            .populate("addedBy", "fullName");

        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        res.status(200).json(content);
    } catch (error) {
        console.log("Error in getContentById:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// INCREMENT VIEW COUNT
// ============================================
export const incrementView = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await Content.findByIdAndUpdate(
            id,
            { $inc: { views: 1 } },
            { new: true }
        ).select("views");
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        res.status(200).json({ success: true, views: content.views });
    } catch (error) {
        console.log("Error in incrementView:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// UPDATE CONTENT
// ============================================
export const updateContent = async (req, res) => {
    try {
        const content = await Content.findById(req.params.id);

        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        if (req.user.role !== "admin" && content.addedBy?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        const updates = { ...req.body };

        // Parse arrays if they come as strings
        if (updates.genre && typeof updates.genre === 'string') {
            updates.genre = updates.genre.split(',').map(g => g.trim());
        }
        if (updates.cast && typeof updates.cast === 'string') {
            updates.cast = updates.cast.split(',').map(c => c.trim());
        }
        if (updates.tags && typeof updates.tags === 'string') {
            updates.tags = updates.tags.split(',').map(t => t.trim());
        }

        const updatedContent = await Content.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Content updated successfully",
            content: updatedContent,
        });
    } catch (error) {
        console.log("Error in updateContent:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// DELETE CONTENT
// ============================================
export const deleteContent = async (req, res) => {
    try {
        const content = await Content.findById(req.params.id);

        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        if (req.user.role !== "admin" && content.addedBy?.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: "Not authorized" });
        }

        await Content.findByIdAndDelete(req.params.id);

        res.status(200).json({ success: true, message: "Content deleted" });
    } catch (error) {
        console.log("Error in deleteContent:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// ADD REVIEW
// ============================================
export const addReview = async (req, res) => {
    try {
        const { rating, comment } = req.body;
        const content = await Content.findById(req.params.id);
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        const alreadyReviewed = content.reviews.find(r => r.user.toString() === req.user._id.toString());
        if (alreadyReviewed) {
            return res.status(400).json({ message: "Already reviewed" });
        }

        content.reviews.push({ user: req.user._id, rating, comment });
        content.numReviews = content.reviews.length;
        content.rating = content.reviews.reduce((acc, r) => r.rating + acc, 0) / content.reviews.length;

        await content.save();
        res.status(201).json({ success: true, message: "Review added" });
    } catch (error) {
        console.log("Error in addReview:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// GET FEATURED CONTENTS
// ============================================
export const getFeaturedContents = async (req, res) => {
    try {
        const featured = await Content.find({ featured: true, isActive: true })
            .select("title poster backdrop rating type releaseYear duration")
            .limit(10);
        res.status(200).json(featured);
    } catch (error) {
        console.log("Error in getFeaturedContents:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// GET TRENDING CONTENTS
// ============================================
export const getTrendingContents = async (req, res) => {
    try {
        const trending = await Content.find({ trending: true, isActive: true })
            .select("title poster backdrop views rating type releaseYear duration")
            .sort({ views: -1 })
            .limit(10);
        res.status(200).json(trending);
    } catch (error) {
        console.log("Error in getTrendingContents:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// GET RECOMMENDED CONTENTS
// ============================================
export const getRecommendedContents = async (req, res) => {
    try {
        const recommended = await Content.find({ isActive: true, rating: { $gte: 4 } })
            .select("title poster backdrop rating type releaseYear duration")
            .limit(10);
        res.status(200).json(recommended);
    } catch (error) {
        console.log("Error in getRecommendedContents:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ============================================
// GET CONTENT STREAM
// ============================================
export const getContentStream = async (req, res) => {
    try {
        const { id } = req.params;
        const { season, episode } = req.query;

        const content = await Content.findById(id);
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }

        const user = await User.findById(req.user._id);
        if ((content.maturityRating === "R" || content.maturityRating === "NC-17") && 
            (!user.subscription || user.subscription.plan === "free")) {
            return res.status(403).json({ message: "Subscription required" });
        }

        let videoUrl = content.videoUrl;

        if ((content.type === "tv-show") && season && episode) {
            const foundSeason = content.seasons?.find(s => s.seasonNumber == season);
            if (foundSeason) {
                const foundEpisode = foundSeason.episodes?.find(e => e.episodeNumber == episode);
                if (foundEpisode) videoUrl = foundEpisode.videoUrl;
            }
        }

        if (!videoUrl) {
            return res.status(404).json({ message: "Video not available" });
        }

        res.status(200).json({ success: true, videoUrl, title: content.title });
    } catch (error) {
        console.log("Error in getContentStream:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};