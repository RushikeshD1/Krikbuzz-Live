import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    team1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true
    },

    team2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Team",
      required: true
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
        default: 0
    },
  },
  {
    timestamps: true,
  }
);

const Match = mongoose.model("Match", matchSchema);

export default Match;