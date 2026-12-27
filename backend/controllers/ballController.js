import mongoose from "mongoose";
import Ball from "../models/ballModel.js";
import Match from "../models/matchModel.js";
import { saveBall } from "../services/ballService.js";


// Get balls after a particular sequence number
export const getBalls = async (req, res) => {
    try {
        const { id } = req.params;
        const since = Number(req.query.since ?? 0);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        if (!Number.isSafeInteger(since) || since < 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid sequence number"
            });
        }

        const matchExists = await Match.exists({ _id: id });

        if (!matchExists) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        const balls = await Ball.find({
            matchId: id,
            seq: { $gt: since }
        })
        .sort({ seq: 1 })
        .lean();

        return res.status(200).json({
            balls
        });

    } catch (error) {
        console.error("Get balls error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch balls"
        });
    }
};

// Add a new delivery
export const addBall = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            innings,
            runs,
            extras,
            wicket,
            isLegalDelivery,
            commentary
        } = req.body;

        // Validate match ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        // Validate input
        if (
            !Number.isInteger(innings) ||
            innings < 1 ||
            innings > 4 ||
            !Number.isInteger(runs) ||
            runs < 0 ||
            !Number.isInteger(extras ?? 0) ||
            (extras ?? 0) < 0 ||
            (wicket !== undefined && typeof wicket !== "boolean") ||
            (isLegalDelivery !== undefined &&
                typeof isLegalDelivery !== "boolean")
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid ball data"
            });
        }

        const ball = await saveBall({
            matchId: id,
            innings,
            runs,
            extras: extras ?? 0,
            wicket: wicket ?? false,
            isLegalDelivery: isLegalDelivery ?? true,
            commentary: commentary ?? ""
        });

        return res.status(201).json({
            success: true,
            message: "Ball recorded successfully",
            ball
        });

    } catch (error) {
        console.error("Add ball error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to record ball"
        });
    }
};

export const getScoreboard = async (req, res) => {
    try {
        const { id } = req.params;
        const innings = Number(req.query.innings || 1);

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        if (![1, 2, 3, 4].includes(innings)) {
            return res.status(400).json({
                success: false,
                message: "Invalid innings"
            });
        }

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        const score = match[`innings${innings}`];

        const runs = score.runs;
        const wickets = score.wickets;
        const legalBalls = score.legalBalls;

        const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

        const runRate = legalBalls === 0
            ? 0
            : Number((runs / (legalBalls / 6)).toFixed(2));

        return res.status(200).json({
            innings,
            runs,
            wickets,
            overs,
            legalBalls,
            runRate
        });

    } catch (error) {
        console.error("Get scoreboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch scoreboard"
        });
    }
};