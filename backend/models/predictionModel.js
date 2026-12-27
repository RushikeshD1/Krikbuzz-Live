
import mongoose from "mongoose";

const predictionSchema = new mongoose.Schema(
  {
    matchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Match",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    innings: {
      type: Number,
      required: true,
      min: 1,
      max: 4,
    },
    over: {
      type: Number,
      required: true,
      min: 0,
    },
    bucket: {
      type: String,
      required: true,
      enum: ["0-5", "6-10", "11+"],
    },
    points: {
        type: Number,
        default: 0
    },
  },
  { timestamps: true }
);

// One prediction per user, per over, per innings, per match
predictionSchema.index(
  { matchId: 1, userId: 1, innings: 1, over: 1 },
  { unique: true }
);

const Prediction = mongoose.model("Prediction", predictionSchema);

export default Prediction;
