const express = require("express");
const { userAuth } = require("../middlewares/auth");
const Chat = require("../models/chat");
const ConnectionRequest = require("../models/connectionRequest");
const chatRouter = express.Router();

// ✅ GET: Fetch chat messages (limited to last 50)
chatRouter.get("/chat/:targetUserId", userAuth, async (req, res) => {
    const { targetUserId } = req.params;
    const userId = req.user._id;

    try {
        // 🚫 Friend check
        const isFriend = await ConnectionRequest.findOne({
            $or: [
                { fromUserId: userId, toUserId: targetUserId, status: "accepted" },
                { fromUserId: targetUserId, toUserId: userId, status: "accepted" },
            ],
        });

        if (!isFriend) {
            return res.status(403).json({ error: "You are not connected with this user" });
        }

        let chat = await Chat.findOne({
            participants: { $all: [userId, targetUserId] },
        }).populate({
            path: "messages.senderId",
            select: "firstName lastName",
        });

        if (!chat) {
            chat = new Chat({
                participants: [userId, targetUserId],
                messages: [],
            });
            await chat.save();
        }

        // 📦 Limit to last 50 messages
        const limitedMessages = chat.messages.slice(-50);

        res.json({ ...chat.toObject(), messages: limitedMessages });
    } catch (error) {
        res.status(400).json({ error: "ERROR: " + error.message });
    }
});

// ✅ POST: Save a message
chatRouter.post("/chat/:targetUserId/message", userAuth, async (req, res) => {
    const { targetUserId } = req.params;
    const { text } = req.body;
    const userId = req.user._id;

    if (!text || text.trim() === "") {
        return res.status(400).json({ error: "Message cannot be empty" });
    }

    try {
        // 🚫 Friend check
        const isFriend = await ConnectionRequest.findOne({
            $or: [
                { fromUserId: userId, toUserId: targetUserId, status: "accepted" },
                { fromUserId: targetUserId, toUserId: userId, status: "accepted" },
            ],
        });

        if (!isFriend) {
            return res.status(403).json({ error: "You are not connected with this user" });
        }

        let chat = await Chat.findOne({
            participants: { $all: [userId, targetUserId] },
        });

        if (!chat) {
            chat = new Chat({
                participants: [userId, targetUserId],
                messages: [],
            });
        }

        chat.messages.push({ senderId: userId, text });
        await chat.save();

        await chat.populate({
            path: "messages.senderId",
            select: "firstName lastName",
        });

        res.status(201).json(chat);
    } catch (error) {
        res.status(400).json({ error: "ERROR: " + error.message });
    }
});

module.exports = chatRouter;