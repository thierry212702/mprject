import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true, // ✅ This creates the index automatically
            lowercase: true,
            trim: true,
        },
        fullName: {
            type: String,
            required: true,
            trim: true,
        },
        password: {
            type: String,
            required: true,
            minlength: 8,
        },
        profilePic: {
            type: String,
            default: "",
        },
        role: {
            type: String,
            enum: ["user", "admin", "content-manager"],
            default: "user",
        },
        subscription: {
            plan: {
                type: String,
                enum: ["free", "basic", "premium", "family"],
                default: "free",
            },
            status: {
                type: String,
                enum: ["active", "expired", "cancelled"],
                default: "active",
            },
            validUntil: Date,
            autoRenew: {
                type: Boolean,
                default: false,
            },
        },
        watchlist: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Content",
        }],
        watchHistory: [{
            content: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Content",
            },
            watchedAt: {
                type: Date,
                default: Date.now,
            },
            progress: Number,
            completed: {
                type: Boolean,
                default: false,
            },
        }],
        preferences: {
            favoriteGenres: [String],
            language: {
                type: String,
                default: "en",
            },
            maturityRating: {
                type: String,
                enum: ["G", "PG", "PG-13", "R", "NC-17"],
                default: "PG-13",
            },
            autoplay: {
                type: Boolean,
                default: true,
            },
            quality: {
                type: String,
                enum: ["480p", "720p", "1080p", "4K"],
                default: "1080p",
            },
        },
        isVerified: {
            type: Boolean,
            default: false,
        },
        verificationToken: String,
        resetPasswordToken: String,
        resetPasswordExpires: Date,
        deviceLimit: {
            type: Number,
            default: 3,
        },
        activeDevices: [{
            deviceId: String,
            lastActive: Date,
            deviceName: String,
        }],
    },
    { timestamps: true }
);

// ❌ REMOVED: userSchema.index({ email: 1 }); - Already indexed via unique: true
// ✅ KEPT: These compound indexes for subscription queries
userSchema.index({ "subscription.plan": 1 });
userSchema.index({ "subscription.status": 1 });

// Optional: Add a compound index for common queries
userSchema.index({ email: 1, role: 1 }); // Useful for admin queries
userSchema.index({ createdAt: -1 }); // For sorting by newest users

const User = mongoose.model("User", userSchema);

export default User;