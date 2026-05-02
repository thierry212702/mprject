import mongoose from "mongoose";

const watchHistorySchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        content: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Content",
            required: true,
        },
        episode: {
            seasonNumber: Number,
            episodeNumber: Number,
        },
        watchedAt: {
            type: Date,
            default: Date.now,
            index: true,
        },
        progress: {
            type: Number, // in seconds
            default: 0,
        },
        duration: {
            type: Number, // total duration in seconds
            required: true,
        },
        completed: {
            type: Boolean,
            default: false,
        },
        device: {
            deviceId: String,
            deviceName: String,
        },
    },
    { timestamps: true }
);

watchHistorySchema.index({ user: 1, content: 1 });
watchHistorySchema.index({ user: 1, watchedAt: -1 });

const WatchHistory = mongoose.model("WatchHistory", watchHistorySchema);

export default WatchHistory;