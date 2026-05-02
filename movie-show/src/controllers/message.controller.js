import cloudinary from "../lib/cloudinary.js"; 
import Message from "../models/message.model.js"; 
import User from "../models/user.model.js"; 
 
export const getUserForSidebar = async (req, res) => {
    try { 
        const loggedInUserId = req.user._id; 
        const filteredUsers = await User.find({ _id: { $ne: loggedInUserId } }).select("-password"); 
        res.status(200).json(filteredUsers); 
    } catch (error) { 
        console.error("Error in getUserForSidebar:", error.message); 
        res.status(500).json({ error: "Internal server error" }); 
    } 
}; 
 
export const getMessages = async (req, res) => {
    try { 
        const { id: userToChatId } = req.params; 
        const myId = req.user._id; 
        const messages = await Message.find({ 
            $or: [ 
                { senderId: myId, receiveId: userToChatId }, 
                { senderId: userToChatId, receiveId: myId } 
            ] 
        }).sort({ createdAt: 1 }); 
        res.status(200).json(messages); 
    } catch (error) { 
        console.log("Error in getMessages:", error.message); 
        res.status(500).json({ message: "Internal server error" }); 
    } 
}; 
 
export const sendMessage = async (req, res) => {
    try { 
        const { text, image } = req.body; 
        const { id: receiveId } = req.params; 
        const senderId = req.user._id; 
        
        let imageUrl; 
        if (image) { 
            const uploadResponse = await cloudinary.uploader.upload(image); 
            imageUrl = uploadResponse.secure_url; 
        } 
        
        // Create the new message object
        const newMessage = new Message({
            senderId,
            receiveId,
            text: text || "",
            image: imageUrl || null
        });
        
        await newMessage.save(); 
        res.status(201).json(newMessage); 
    } catch (error) { 
        console.log("Error in sendMessage:", error.message); 
        res.status(500).json({ error: "Server error" }); 
    } 
};