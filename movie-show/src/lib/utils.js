import jwt from "jsonwebtoken";
import crypto from "crypto";

export const generateToken = (userId, res) => {
    const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
        expiresIn: "7d",
    });

    res.cookie("jwt", token, {
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
    });

    return token;
};

export const generateResetToken = () => {
    const resetToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
        .createHash("sha256")
        .update(resetToken)
        .digest("hex");
    return { resetToken, hashedToken };
};

export const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};

export const formatViews = (views) => {
    if (views >= 1000000) {
        return (views / 1000000).toFixed(1) + 'M';
    }
    if (views >= 1000) {
        return (views / 1000).toFixed(1) + 'K';
    }
    return views.toString();
};

export const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
};

export const calculateSimilarity = (content1, content2) => {
    const commonGenres = content1.genre.filter(genre => content2.genre.includes(genre)).length;
    const maxGenres = Math.max(content1.genre.length, content2.genre.length);
    return commonGenres / maxGenres;
};

export const paginate = (array, page, limit) => {
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;

    const results = {
        data: array.slice(startIndex, endIndex),
        page,
        limit,
        totalPages: Math.ceil(array.length / limit),
        totalItems: array.length,
    };

    return results;
};