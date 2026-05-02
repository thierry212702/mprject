import { generateToken } from "../lib/utils.js";
import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import nodemailer from "nodemailer";

// Create transporter only when needed - no startup verification
const getTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.EMAIL_HOST || "smtp.gmail.com",
        port: parseInt(process.env.EMAIL_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        tls: {
            rejectUnauthorized: false
        }
    });
};

export const signup = async (req, res) => {
    try {
        const { fullName, email, password } = req.body;

        if (!fullName || !email || !password) {
            return res.status(400).json({ message: "All fields are required!" });
        }

        if (password.length < 8) {
            return res.status(400).json({ message: "Password must have at least 8 characters!" });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            fullName,
            email,
            password: hashedPassword,
            isVerified: true,
        });

        await newUser.save();

        generateToken(newUser._id, res);

        res.status(201).json({
            _id: newUser._id,
            fullName: newUser.fullName,
            email: newUser.email,
            profilePic: newUser.profilePic,
            role: newUser.role,
            subscription: newUser.subscription,
            message: "Registration successful!",
        });
    } catch (error) {
        console.log("Error in signup:", error.message);

        if (error.code === 11000) {
            return res.status(400).json({ message: "Email already exists" });
        }

        res.status(500).json({ message: "Internal server error" });
    }
};

export const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid credentials" });
        }

        if (!user.isVerified) {
            return res.status(400).json({
                message: "Please verify your email first. Check your inbox.",
                needsVerification: true
            });
        }

        generateToken(user._id, res);

        res.status(200).json({
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            profilePic: user.profilePic,
            role: user.role,
            subscription: user.subscription,
            preferences: user.preferences,
        });

    } catch (error) {
        console.log("Error in login:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const logout = (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 });
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log("Error in logout:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const { profilePic, fullName, preferences } = req.body;
        const userId = req.user._id;

        const updateData = {};
        if (profilePic) updateData.profilePic = profilePic;
        if (fullName) updateData.fullName = fullName;
        if (preferences) updateData.preferences = preferences;

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, select: "-password" }
        );

        res.status(200).json(updatedUser);
    } catch (error) {
        console.log("Error in updateProfile:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const checkAuth = (req, res) => {
    try {
        res.status(200).json(req.user);
    } catch (error) {
        console.log("Error in checkAuth:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const resetToken = crypto.randomBytes(32).toString("hex");
        user.resetPasswordToken = resetToken;
        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
        await user.save();

        const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;

        const mailOptions = {
            from: `"StreamFlix" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Password Reset Request - StreamFlix",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #e50914;">StreamFlix</h2>
                    <div style="background-color: #f9f9f9; padding: 30px; border-radius: 10px;">
                        <h2 style="color: #333; margin-top: 0;">Password Reset Request</h2>
                        <p>Hello ${user.fullName},</p>
                        <p>We received a request to reset your password. Click the button below to create a new password:</p>
                        <div style="text-align: center; margin: 30px 0;">
                            <a href="${resetUrl}" style="background-color: #e50914; color: white; padding: 14px 28px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">
                                Reset Password
                            </a>
                        </div>
                        <p>If the button doesn't work, copy and paste this link in your browser:</p>
                        <p style="word-break: break-all; color: #666; background-color: #eee; padding: 10px; border-radius: 5px;">${resetUrl}</p>
                        <p><strong>⚠️ This link will expire in 1 hour.</strong></p>
                        <p style="color: #666;">If you didn't request a password reset, please ignore this email. Your account is still secure.</p>
                    </div>
                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
                    <p style="color: #999; font-size: 12px; text-align: center;">
                        This is an automated message from StreamFlix. Please do not reply to this email.<br>
                        &copy; 2026 StreamFlix. All rights reserved.
                    </p>
                </div>
            `,
        };

        try {
            const emailTransporter = getTransporter();
            await emailTransporter.sendMail(mailOptions);
            console.log('✅ Password reset email sent to:', email);
        } catch (emailError) {
            console.error('❌ Failed to send email:', emailError.message);
            return res.status(500).json({ 
                message: "Failed to send reset email. Please try again later." 
            });
        }

        res.status(200).json({ message: "Password reset email sent! Check your inbox." });
    } catch (error) {
        console.log("Error in forgotPassword:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const resetPassword = async (req, res) => {
    try {
        const { token, newPassword } = req.body;

        if (!token || !newPassword) {
            return res.status(400).json({ message: "Token and new password are required" });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({ message: "Password must have at least 8 characters" });
        }

        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: Date.now() },
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset token" });
        }

        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        res.status(200).json({ message: "Password reset successful! You can now login with your new password." });
    } catch (error) {
        console.log("Error in resetPassword:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};

export const updateSubscription = async (req, res) => {
    try {
        const { plan, autoRenew } = req.body;
        const userId = req.user._id;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const updates = {};
        if (plan) {
            updates["subscription.plan"] = plan;
            updates["subscription.status"] = "active";
            updates["subscription.validUntil"] = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
        }
        if (autoRenew !== undefined) {
            updates["subscription.autoRenew"] = autoRenew;
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updates,
            { new: true, select: "-password" }
        );

        res.status(200).json({
            message: "Subscription updated successfully",
            subscription: updatedUser.subscription,
        });
    } catch (error) {
        console.log("Error in updateSubscription:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
};