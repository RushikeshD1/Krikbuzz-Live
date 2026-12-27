import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },

    team1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    team2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true,
    },

    venue: {
      type: String,
      required: true,
    },

    matchType: {
      type: String,
      enum: ["T20", "ODI", "TEST"],
      required: true,
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "upcoming",
    },

    startTime: {
      type: Date,
      required: true,
    },

    lastSeq: {
      type: Number,
      default: 0,
    },

    currentInnings: {
      type: Number,
      default: 1,
      min: 1,
      max: 4,
    },

    innings1: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      legalBalls: { type: Number, default: 0 },
    },

    innings2: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      legalBalls: { type: Number, default: 0 },
    },

    innings3: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      legalBalls: { type: Number, default: 0 },
    },

    innings4: {
      runs: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
      legalBalls: { type: Number, default: 0 },
    },

    target: {
      type: Number,
      default: null,
    },

    result: {
      type: String,
      default: "",
    },

    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      default: null,
    },

    isInningsBreak: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  },
);

const Match = mongoose.model("Match", matchSchema);

export default Match;
