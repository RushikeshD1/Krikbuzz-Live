import express from "express";
import { createMatch, deleteMatch, getMatchById, getMatches, startMatch, updateMatch } from "../controllers/mathController.js";
import authorizeRoles from "../middlewares/roleMiddleware.js";
import authMiddleware from "../middlewares/authMiddleware.js";
import { addBall, getBalls, getScoreboard } from "../controllers/ballController.js";
import { simulateBall } from "../controllers/simulationController.js";

const router = express.Router();


router.post("/create", authMiddleware ,authorizeRoles("admin"), createMatch);

router.put("/:id", authMiddleware, authorizeRoles("admin"), updateMatch);
router.delete("/:id", authMiddleware, authorizeRoles("admin"), deleteMatch);

router.get("/", getMatches);
router.get("/:id",  getMatchById);

router.get("/:id/balls", getBalls);
router.post("/:id/balls", authMiddleware, authorizeRoles("admin"), addBall);

router.get("/:id/scoreboard", getScoreboard);

router.post("/:id/simulate", authMiddleware, authorizeRoles("admin"), simulateBall);
router.post("/:id/start", authMiddleware, authorizeRoles("admin"), startMatch);

export default router;