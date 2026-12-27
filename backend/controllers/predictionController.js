import mongoose from "mongoose";
import Match from "../models/matchModel.js";
import Ball from "../models/ballModel.js";
import Prediction from "../models/predictionModel.js";

export const createPrediction = async (req, res) => {
    try {
        const { id } = req.params;
        const { innings, over, bucket } = req.body;

        // Validate match ID
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        // Validate prediction data
        if (
            !Number.isInteger(innings) ||
            innings < 1 ||
            innings > 4 ||
            !Number.isInteger(over) ||
            over < 0 ||
            !["0-5", "6-10", "11+"].includes(bucket)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid prediction data"
            });
        }

        // Only fans can predict
        if (req.user.role !== "fan") {
            return res.status(403).json({
                success: false,
                message: "Only fans can submit predictions"
            });
        }

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        if (match.status !== "live") {
            return res.status(400).json({
                success: false,
                message: "Predictions are available only during live matches"
            });
        }

        // Check whether this over has already started
        const overStarted = await Ball.exists({
            matchId: id,
            innings,
            over
        });

        if (overStarted) {
            return res.status(400).json({
                success: false,
                message: "Predictions are locked. This over has already started."
            });
        }

        // Ensure the previous over has finished before predicting
        if (over > 0) {
            const previousOverBalls = await Ball.find({
                matchId: id,
                innings,
                over: over - 1
            });

            const legalBalls = previousOverBalls.filter(
                (ball) => ball.isLegalDelivery
            ).length;

            if (legalBalls < 6) {
                return res.status(400).json({
                    success: false,
                    message: "The previous over has not finished yet"
                });
            }
        }

        const prediction = await Prediction.create({
            matchId: id,
            userId: req.user.userId,
            innings,
            over,
            bucket
        });

        return res.status(201).json({
            success: true,
            message: "Prediction submitted successfully",
            prediction
        });

    } catch (error) {
        // Duplicate prediction
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You have already predicted for this over"
            });
        }

        console.error("Create prediction error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit prediction"
        });
    }
};

export const getPredictionLeaderboard = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID"
            });
        }

        const matchExists = await Match.exists({ _id: id });

        if (!matchExists) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        const leaderboard = await Prediction.aggregate([
            {
                $match: {
                    matchId: new mongoose.Types.ObjectId(id)
                }
            },
            {
                $group: {
                    _id: "$userId",
                    totalPoints: { $sum: "$points" },
                    totalPredictions: { $sum: 1 }
                }
            },
            {
                $sort: {
                    totalPoints: -1
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "_id",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    _id: 0,
                    userId: "$_id",
                    name: "$user.name",
                    totalPoints: 1,
                    totalPredictions: 1
                }
            }
        ]);

        return res.status(200).json({
            success: true,
            leaderboard
        });

    } catch (error) {
        console.error("Prediction leaderboard error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch leaderboard"
        });
    }
};

export const getOverPredictionResult = async (req, res) => {
    try {
        const { id } = req.params;
        const { innings, over } = req.query;

        if (
            !mongoose.Types.ObjectId.isValid(id) ||
            !Number.isInteger(Number(innings)) ||
            Number(innings) < 1 ||
            Number(innings) > 4 ||
            !Number.isInteger(Number(over)) ||
            Number(over) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid request data"
            });
        }

        const match = await Match.findById(id);

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found"
            });
        }

        const balls = await Ball.find({
            matchId: id,
            innings: Number(innings),
            over: Number(over)
        });

        const legalBalls = balls.filter(
            (ball) => ball.isLegalDelivery
        ).length;

        if (legalBalls < 6) {
            return res.status(400).json({
                success: false,
                message: "This over is not completed yet"
            });
        }

        const actualRuns = balls.reduce(
            (total, ball) => total + ball.totalRuns,
            0
        );

        let actualBucket;

        if (actualRuns <= 5) actualBucket = "0-5";
        else if (actualRuns <= 10) actualBucket = "6-10";
        else actualBucket = "11+";

        const prediction = await Prediction.findOne({
            matchId: id,
            userId: req.user.userId,
            innings: Number(innings),
            over: Number(over)
        });

        return res.status(200).json({
            success: true,
            actualRuns,
            actualBucket,
            prediction: prediction
                ? {
                    bucket: prediction.bucket,
                    points: prediction.points
                }
                : null
        });

    } catch (error) {
        console.error("Get over prediction result error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch over result"
        });
    }
};
