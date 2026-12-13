import mongoose from "mongoose";

const bowlingSessionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  date: {
    type: Date,
    required: true,
    default: Date.now
  },
  sessionType: {
    type: String,
    enum: ["Practice", "Match", "Gym", "Other"],
    default: "Practice"
  },
  oversCompleted: {
    type: Number,
    required: true,
    min: 0,
    max: 100,
    validate: Number.isInteger
  },
  ballsInOver: {
    type: Number,
    required: true,
    min: 0,
    max: 5,
    validate: Number.isInteger
  },
  runsConceded: {
    type: Number,
    required: true,
    min: 0,
    max: 1000,
    validate: Number.isInteger
  },
  wickets: {
    type: Number,
    required: true,
    min: 0,
    max: 10,
    validate: Number.isInteger
  },
  intensity: {
    type: String,
    enum: ["Low", "Medium", "High"],
    default: "Medium"
  },
  fatigue: {
    type: Number,
    min: 1,
    max: 10,
    default: 5,
    validate: Number.isInteger
  },
  notes: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ""
  }
}, { timestamps: true });

export default mongoose.model("BowlingSession", bowlingSessionSchema);
