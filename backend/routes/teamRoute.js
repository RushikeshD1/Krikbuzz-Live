import express from "express";
import { createTeam, deleteTeam, getTeamById, getTeams, updateTeam } from "../controllers/teamController.js";
import authorizeRoles from "../middlewares/roleMiddleware.js";
import authMiddleware from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/create", authMiddleware, authorizeRoles("admin"), createTeam);
router.get("/", getTeams);

router.get("/:id", getTeamById);

router.put("/:id", authMiddleware, authorizeRoles("admin"), updateTeam);
router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteTeam);

export default router;