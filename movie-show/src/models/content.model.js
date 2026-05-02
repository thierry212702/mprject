import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5,
    },
    comment: {
        type: String,
        required: true,
    },
    helpful: {
        type: Number,
        default: 0,
    },
}, { timestamps: true });

const episodeSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
    },
    description: String,
    seasonNumber: {
        type: Number,
        required: true,
    },
    episodeNumber: {
        type: Number,
        required: true,
    },
    duration: Number,
    videoUrl: String,
    thumbnail: String,
    releaseDate: Date,
    views: {
        type: Number,
        default: 0,
    },
});

const contentSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
        },
        type: {
            type: String,
            enum: ["movie", "tv-show", "music", "documentary"],
            required: true,
        },
        genre: [{
            type: String,  // ✅ REMOVED ENUM - Now accepts any genre
        }],
        releaseYear: {
            type: Number,
            required: true,
        },
        duration: Number,
        directors: [String],
        cast: [String],
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        numReviews: {
            type: Number,
            default: 0,
        },
        reviews: [reviewSchema],
        maturityRating: {
            type: String,
            enum: ["G", "PG", "PG-13", "R", "NC-17"],
            required: true,
        },
        poster: String,
        backdrop: String,
        trailerUrl: String,
        videoUrl: String,
        subtitles: [{
            language: String,
            url: String,
        }],
        audioLanguages: [String],
        seasons: [{
            seasonNumber: Number,
            episodes: [episodeSchema],
        }],
        featured: {
            type: Boolean,
            default: false,
        },
        trending: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        views: {
            type: Number,
            default: 0,
        },
        watchTime: {
            type: Number,
            default: 0,
        },
        addedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
        tags: [String],
        imdbRating: Number,
        rottenTomatoes: Number,
        metacritic: Number,
    },
    { timestamps: true }
);

// Indexes for search and filtering
contentSchema.index({ title: "text", description: "text" });
contentSchema.index({ type: 1 });
contentSchema.index({ genre: 1 });
contentSchema.index({ releaseYear: 1 });
contentSchema.index({ rating: -1 });
contentSchema.index({ featured: 1 });
contentSchema.index({ trending: 1 });
contentSchema.index({ views: -1 });

const Content = mongoose.model("Content", contentSchema);

export default Content;