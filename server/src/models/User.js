import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 60
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    maxlength: 120
  },
  password: {
    type: String,
    required: true,
    select: false
  },
  bowlingStyle: {
    type: String,
    enum: ["Right-arm fast", "Left-arm fast", "Right-arm medium", "Left-arm medium", "Other"],
    default: "Right-arm fast"
  }
}, { timestamps: true });

export default mongoose.model("User", userSchema);
