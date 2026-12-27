import Ball from "../models/ballModel.js";
import Prediction from "../models/predictionModel.js";

export const scoreOverPredictions = async (matchId, innings, over) => {
    try {
        // Get all deliveries of this over
        const balls = await Ball.find({
            matchId,
            innings,
            over
        });

        // An over is complete after 6 legal deliveries
        const legalBalls = balls.filter(
            (ball) => ball.isLegalDelivery
        ).length;

        if (legalBalls < 6) {
            return;
        }

        // Calculate total runs in the over
        const totalRuns = balls.reduce(
            (total, ball) => total + ball.totalRuns,
            0
        );

        // Find actual runs bucket
        let actualBucket;

        if (totalRuns <= 5) {
            actualBucket = "0-5";
        } else if (totalRuns <= 10) {
            actualBucket = "6-10";
        } else {
            actualBucket = "11+";
        }

        const buckets = ["0-5", "6-10", "11+"];

        const actualIndex = buckets.indexOf(actualBucket);

        // Get predictions for this over
        const predictions = await Prediction.find({
            matchId,
            innings,
            over
        });

        // Award points
        for (const prediction of predictions) {
            const predictedIndex = buckets.indexOf(prediction.bucket);

            let points = 0;

            if (predictedIndex === actualIndex) {
                points = 10;
            } else if (
                Math.abs(predictedIndex - actualIndex) === 1
            ) {
                points = 3;
            }

            prediction.points = points;
            await prediction.save();
        }

        console.log(
            `Predictions scored | Over: ${over + 1} | Actual runs: ${totalRuns} | Bucket: ${actualBucket}`
        );

    } catch (error) {
        console.error("Prediction scoring error:", error.message);
    }
};
