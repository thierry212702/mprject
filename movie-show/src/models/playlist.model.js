import mongoose from "mongoose";

const playlistSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: String,
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        contents: [{
            content: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Content",
            },
            addedAt: {
                type: Date,
                default: Date.now,
            },
            order: Number,
        }],
        isPublic: {
            type: Boolean,
            default: false,
        },
        thumbnail: String,
        views: {
            type: Number,
            default: 0,
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        }],
        tags: [String],
    },
    { timestamps: true }
);

playlistSchema.index({ user: 1 });
playlistSchema.index({ isPublic: 1 });
playlistSchema.index({ name: "text", description: "text" });

const Playlist = mongoose.model("Playlist", playlistSchema);

export default Playlist;