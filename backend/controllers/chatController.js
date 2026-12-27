import mongoose from "mongoose";
import Chat from "../models/chatModel.js";
import Match from "../models/matchModel.js";
import { broadcastChat } from "../websocket/initializeWebSocket.js";
import containsAbusiveWords from "../utils/chatModeration.js";

const messageLimits = new Map();

// Get recent chat messages
export const getChatMessages = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid match ID" });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    const messages = await Chat.find({ matchId: id })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({ messages: messages.reverse() });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// Send a chat message
export const sendChatMessage = async (req, res) => {
  try {
    const { id } = req.params;
    const { message } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid match ID" });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({ message: "Message is required" });
    }

    if (message.length > 500) {
      return res.status(400).json({ message: "Message is too long" });
    }

    if (containsAbusiveWords(message)) {
      return res.status(422).json({
        message: "Your message contains inappropriate language.",
      });
    }

    const match = await Match.findById(id);

    if (!match) {
      return res.status(404).json({ message: "Match not found" });
    }

    const userId = req.user.userId;
    const key = `${id}:${userId}`;
    const now = Date.now();

    const userMessages = messageLimits.get(key) || [];

    const recentMessages = userMessages.filter(
    (time) => now - time < 10000
    );

    if (recentMessages.length >= 5) {
    return res.status(429).json({
        message: "You can send only 5 messages in 10 seconds",
    });
    }

    const chat = await Chat.create({
      matchId: id,
      userId: req.user.userId,
      message: message.trim(),
    });

    recentMessages.push(now);
    messageLimits.set(key, recentMessages);

    const savedMessage = await Chat.findById(chat._id)
      .populate("userId", "name");

    broadcastChat(id, savedMessage);

    return res.status(201).json({
      message: "Message sent successfully",
      chat: savedMessage,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};