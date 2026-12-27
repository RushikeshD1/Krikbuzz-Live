import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import {
  getChatMessages,
  sendChatMessage,
} from "../controllers/chatController.js";

const router = express.Router();

router.get("/:id/chat", authMiddleware, getChatMessages);
router.post("/:id/chat", authMiddleware, sendChatMessage);

export default router;