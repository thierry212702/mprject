import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const protectRoute = async (req, res, next) => {
    try {
        const token = req.cookies.jwt || req.headers.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({ message: "Unauthorized - No token provided" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (!decoded) {
            return res.status(401).json({ message: "Unauthorized - invalid token" });
        }

        const user = await User.findById(decoded.userId).select("-password");

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        req.user = user;
        next();

    } catch (error) {
        console.log("Error in protectRoute:", error.message);
        if (error.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Invalid token" });
        }
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired" });
        }
        res.status(500).json({ message: "Internal server error" });
    }
};

export const isAdmin = (req, res, next) => {
    if (req.user && req.user.role === "admin") {
        next();
    } else {
        res.status(403).json({ message: "Access denied. Admin only." });
    }
};

export const isContentManager = (req, res, next) => {
    if (req.user && (req.user.role === "content-manager" || req.user.role === "admin")) {
        next();
    } else {
        res.status(403).json({ message: "Access denied. Content manager only." });
    }
};

export const checkSubscription = (requiredPlan = "basic") => {
    return (req, res, next) => {
        const user = req.user;
        const planLevels = { "free": 0, "basic": 1, "premium": 2, "family": 2 };

        if (planLevels[user.subscription?.plan] >= planLevels[requiredPlan] &&
            user.subscription?.status === "active") {
            next();
        } else {
            res.status(403).json({
                message: `This feature requires ${requiredPlan} subscription or higher`
            });
        }
    };
};