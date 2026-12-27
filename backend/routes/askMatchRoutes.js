import express from "express";
import authMiddleware from "../middlewares/authMiddleware.js";
import { askMatch } from "../controllers/askMatchController.js";

const router = express.Router();

router.post("/:id/ask", authMiddleware, askMatch);

export default router;