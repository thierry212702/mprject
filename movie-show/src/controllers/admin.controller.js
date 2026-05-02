import mongoose from "mongoose";
import User from "../models/user.model.js";
import Content from "../models/content.model.js";

// ============================================
// DASHBOARD & ANALYTICS
// ============================================

export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalContent = await Content.countDocuments();
        const premiumUsers = await User.countDocuments({ "subscription.plan": { $ne: "free" } });
        
        const contents = await Content.find().select("views");
        const totalViews = contents.reduce((sum, content) => sum + (content.views || 0), 0);

        res.json({
            totalUsers,
            totalContent,
            totalViews,
            premiumUsers
        });
    } catch (error) {
        console.error("Dashboard stats error:", error);
        res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
};

export const getAnalytics = async (req, res) => {
    try {
        const moviesCount = await Content.countDocuments({ type: "movie" });
        const tvShowsCount = await Content.countDocuments({ type: "tv-show" });
        const musicCount = await Content.countDocuments({ type: "music" });
        const documentaryCount = await Content.countDocuments({ type: "documentary" });
        
        const contents = await Content.find().select("genre");
        const genreCounts = {};
        contents.forEach(content => {
            if (content.genre) {
                content.genre.forEach(g => {
                    genreCounts[g] = (genreCounts[g] || 0) + 1;
                });
            }
        });

        const usersByPlan = await User.aggregate([
            { $group: { _id: "$subscription.plan", count: { $sum: 1 } } }
        ]);

        res.json({
            contentByType: { movies: moviesCount, tvShows: tvShowsCount, music: musicCount, documentary: documentaryCount },
            genreCounts,
            usersByPlan
        });
    } catch (error) {
        console.error("Analytics error:", error);
        res.status(500).json({ message: "Failed to fetch analytics" });
    }
};

// ============================================
// USER MANAGEMENT
// ============================================

export const getUsers = async (req, res) => {
    try {
        const users = await User.find()
            .select("-password")
            .sort({ createdAt: -1 });

        res.json({ users });
    } catch (error) {
        console.error("Get users error:", error);
        res.status(500).json({ message: "Failed to fetch users" });
    }
};

export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { fullName, role, subscription } = req.body;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (fullName) user.fullName = fullName;
        if (role) user.role = role;
        if (subscription) user.subscription = { ...user.subscription, ...subscription };

        await user.save();

        const updatedUser = await User.findById(id).select("-password");
        res.json({ message: "User updated successfully", user: updatedUser });
    } catch (error) {
        console.error("Update user error:", error);
        res.status(500).json({ message: "Failed to update user" });
    }
};

export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        if (user.role === "admin") {
            const adminCount = await User.countDocuments({ role: "admin" });
            if (adminCount <= 1) {
                return res.status(400).json({ message: "Cannot delete the last admin user" });
            }
        }

        await User.findByIdAndDelete(id);
        res.json({ message: "User deleted successfully" });
    } catch (error) {
        console.error("Delete user error:", error);
        res.status(500).json({ message: "Failed to delete user" });
    }
};

// ============================================
// CONTENT MANAGEMENT - MATCHES YOUR MODEL
// ============================================

export const getAdminContents = async (req, res) => {
    try {
        const { type, search } = req.query;
        
        const query = {};
        if (type && type !== 'all') query.type = type;
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { directors: { $regex: search, $options: 'i' } }
            ];
        }

        const contents = await Content.find(query)
            .sort({ createdAt: -1 });

        res.json({ contents });
    } catch (error) {
        console.error("Get admin contents error:", error);
        res.status(500).json({ message: "Failed to fetch contents" });
    }
};

export const getContentById = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await Content.findById(id);
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        res.json(content);
    } catch (error) {
        console.error("Get content by id error:", error);
        res.status(500).json({ message: "Failed to fetch content" });
    }
};

export const createContent = async (req, res) => {
    try {
        const contentData = { ...req.body };
        
        // Map frontend fields to your model fields
        const mappedData = {
            title: contentData.title,
            description: contentData.description,
            type: contentData.type === 'series' ? 'tv-show' : contentData.type, // Map 'series' to 'tv-show'
            genre: Array.isArray(contentData.genre) ? contentData.genre : 
                   (typeof contentData.genre === 'string' ? 
                    (contentData.genre.startsWith('[') ? JSON.parse(contentData.genre) : 
                     contentData.genre.split(',').map(g => g.trim().toLowerCase())) : []),
            releaseYear: parseInt(contentData.releaseYear) || new Date().getFullYear(),
            duration: contentData.duration ? parseInt(contentData.duration) : undefined,
            directors: contentData.director ? [contentData.director] : [],
            cast: Array.isArray(contentData.cast) ? contentData.cast :
                  (typeof contentData.cast === 'string' ?
                   (contentData.cast.startsWith('[') ? JSON.parse(contentData.cast) :
                    contentData.cast.split(',').map(c => c.trim())) : []),
            rating: parseFloat(contentData.rating) || 0,
            maturityRating: contentData.maturityRating || 'PG-13',
            poster: contentData.posterUrl || contentData.poster || '',
            backdrop: contentData.backdrop || '',
            trailerUrl: contentData.trailerUrl || '',
            videoUrl: contentData.videoUrl || '',
            featured: contentData.isFeatured || false,
            trending: contentData.isTrending || false,
            isActive: contentData.isPublished !== false,
            addedBy: req.user._id,
            tags: Array.isArray(contentData.tags) ? contentData.tags :
                  (typeof contentData.tags === 'string' ?
                   (contentData.tags.startsWith('[') ? JSON.parse(contentData.tags) :
                    contentData.tags.split(',').map(t => t.trim())) : []),
            imdbRating: contentData.imdbRating || contentData.rating || 0,
        };

        // Handle file uploads
        if (req.files) {
            if (req.files.poster && req.files.poster[0]) {
                mappedData.poster = `/uploads/posters/${req.files.poster[0].filename}`;
            }
            if (req.files.trailer && req.files.trailer[0]) {
                mappedData.trailerUrl = `/uploads/trailers/${req.files.trailer[0].filename}`;
            }
            if (req.files.video && req.files.video[0]) {
                mappedData.videoUrl = `/uploads/videos/${req.files.video[0].filename}`;
            }
        }

        const content = await Content.create(mappedData);
        
        res.status(201).json({
            success: true,
            message: "Content created successfully",
            content
        });
    } catch (error) {
        console.error("Create content error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to create content"
        });
    }
};

export const updateContent = async (req, res) => {
    try {
        const { id } = req.params;
        const contentData = { ...req.body };
        
        // Map frontend fields to model fields
        const mappedData = {};
        
        if (contentData.title) mappedData.title = contentData.title;
        if (contentData.description) mappedData.description = contentData.description;
        if (contentData.type) mappedData.type = contentData.type === 'series' ? 'tv-show' : contentData.type;
        
        if (contentData.genre !== undefined) {
            mappedData.genre = Array.isArray(contentData.genre) ? contentData.genre :
                (typeof contentData.genre === 'string' ?
                 (contentData.genre.startsWith('[') ? JSON.parse(contentData.genre) :
                  contentData.genre.split(',').map(g => g.trim().toLowerCase())) : []);
        }
        
        if (contentData.releaseYear) mappedData.releaseYear = parseInt(contentData.releaseYear);
        if (contentData.duration) mappedData.duration = parseInt(contentData.duration);
        if (contentData.director) mappedData.directors = [contentData.director];
        
        if (contentData.cast !== undefined) {
            mappedData.cast = Array.isArray(contentData.cast) ? contentData.cast :
                (typeof contentData.cast === 'string' ?
                 (contentData.cast.startsWith('[') ? JSON.parse(contentData.cast) :
                  contentData.cast.split(',').map(c => c.trim())) : []);
        }
        
        if (contentData.rating) mappedData.rating = parseFloat(contentData.rating);
        if (contentData.maturityRating) mappedData.maturityRating = contentData.maturityRating;
        if (contentData.posterUrl) mappedData.poster = contentData.posterUrl;
        if (contentData.trailerUrl) mappedData.trailerUrl = contentData.trailerUrl;
        if (contentData.videoUrl) mappedData.videoUrl = contentData.videoUrl;
        if (contentData.isFeatured !== undefined) mappedData.featured = contentData.isFeatured;
        if (contentData.isTrending !== undefined) mappedData.trending = contentData.isTrending;
        if (contentData.isPublished !== undefined) mappedData.isActive = contentData.isPublished;
        
        if (contentData.tags !== undefined) {
            mappedData.tags = Array.isArray(contentData.tags) ? contentData.tags :
                (typeof contentData.tags === 'string' ?
                 (contentData.tags.startsWith('[') ? JSON.parse(contentData.tags) :
                  contentData.tags.split(',').map(t => t.trim())) : []);
        }

        // Handle file uploads
        if (req.files) {
            if (req.files.poster && req.files.poster[0]) {
                mappedData.poster = `/uploads/posters/${req.files.poster[0].filename}`;
            }
            if (req.files.trailer && req.files.trailer[0]) {
                mappedData.trailerUrl = `/uploads/trailers/${req.files.trailer[0].filename}`;
            }
            if (req.files.video && req.files.video[0]) {
                mappedData.videoUrl = `/uploads/videos/${req.files.video[0].filename}`;
            }
        }

        const content = await Content.findByIdAndUpdate(id, mappedData, { new: true, runValidators: true });
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        res.json({
            success: true,
            message: "Content updated successfully",
            content
        });
    } catch (error) {
        console.error("Update content error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to update content"
        });
    }
};

export const deleteContent = async (req, res) => {
    try {
        const { id } = req.params;
        
        const content = await Content.findById(id);
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        await Content.findByIdAndDelete(id);
        
        res.json({
            success: true,
            message: "Content deleted successfully"
        });
    } catch (error) {
        console.error("Delete content error:", error);
        res.status(500).json({
            success: false,
            message: error.message || "Failed to delete content"
        });
    }
};

// ============================================
// CONTENT TOGGLES - UPDATED FOR YOUR MODEL
// ============================================

export const toggleContentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await Content.findById(id);
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        content.isActive = !content.isActive;
        await content.save();
        
        res.json({
            success: true,
            message: `Content ${content.isActive ? 'published' : 'unpublished'}`,
            isPublished: content.isActive
        });
    } catch (error) {
        console.error("Toggle status error:", error);
        res.status(500).json({ message: "Failed to toggle status" });
    }
};

export const toggleFeatured = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await Content.findById(id);
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        content.featured = !content.featured;
        await content.save();
        
        res.json({
            success: true,
            message: `Content ${content.featured ? 'featured' : 'unfeatured'}`,
            isFeatured: content.featured
        });
    } catch (error) {
        console.error("Toggle featured error:", error);
        res.status(500).json({ message: "Failed to toggle featured" });
    }
};

export const toggleTrending = async (req, res) => {
    try {
        const { id } = req.params;
        const content = await Content.findById(id);
        
        if (!content) {
            return res.status(404).json({ message: "Content not found" });
        }
        
        content.trending = !content.trending;
        await content.save();
        
        res.json({
            success: true,
            message: `Content ${content.trending ? 'trending' : 'not trending'}`,
            isTrending: content.trending
        });
    } catch (error) {
        console.error("Toggle trending error:", error);
        res.status(500).json({ message: "Failed to toggle trending" });
    }
};