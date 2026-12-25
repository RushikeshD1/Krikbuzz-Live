import mongoose from "mongoose";

const ballSchema = new mongoose.Schema(
    {
        matchId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Match",
            required: true
        },

        seq: {
            type: Number,
            required: true
        },

        innings: {
            type: Number,
            required: true
        },

        over: {
            type: Number,
            required: true
        },

        ball: {
            type: Number,
            required: true
        },

        runs: {
            type: Number,
            default: 0
        },

        extras: {
            type: Number,
            default: 0
        },

        totalRuns: {
            type: Number,
            default: 0
        },

        wicket: {
            type: Boolean,
            default: false
        },

        commentary: {
            type: String,
            default: ""
        },

        isLegalDelivery: {
            type: Boolean,
            default: true
        },
    },
    {
        timestamps: true
    }
);

// Unique sequence number per match
ballSchema.index(
    { matchId: 1, seq: 1 },
    { unique: true }
);

const Ball = mongoose.model("Ball", ballSchema);

export default Ball;