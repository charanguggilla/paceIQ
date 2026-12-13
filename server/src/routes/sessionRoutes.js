import { Router } from "express";
import mongoose from "mongoose";
import BowlingSession from "../models/BowlingSession.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);

const validateSession = (body) => {
  const integerFields = ["oversCompleted", "ballsInOver", "runsConceded", "wickets", "fatigue"];
  for (const field of integerFields) {
    if (!Number.isInteger(body[field])) return `${field} must be an integer`;
  }
  if (body.oversCompleted < 0 || body.oversCompleted > 100) return "Overs must be between 0 and 100";
  if (body.ballsInOver < 0 || body.ballsInOver > 5) return "Additional balls must be between 0 and 5";
  if (body.runsConceded < 0 || body.runsConceded > 1000) return "Runs must be between 0 and 1000";
  if (body.wickets < 0 || body.wickets > 10) return "Wickets must be between 0 and 10";
  if (body.fatigue < 1 || body.fatigue > 10) return "Fatigue must be between 1 and 10";
  if (!["Low", "Medium", "High"].includes(body.intensity)) return "Invalid intensity";
  if (!["Practice", "Match", "Gym", "Other"].includes(body.sessionType)) return "Invalid session type";
  if (!body.date || Number.isNaN(Date.parse(body.date))) return "A valid date is required";
  return null;
};

router.get("/", async (req, res, next) => {
  try {
    const sessions = await BowlingSession.find({ user: req.user._id }).sort({ date: -1 });
    res.json(sessions);
  } catch (error) {
    next(error);
  }
});

router.post("/", async (req, res, next) => {
  try {
    const errorMessage = validateSession(req.body);
    if (errorMessage) return res.status(400).json({ message: errorMessage });

    const session = await BowlingSession.create({
      ...req.body,
      user: req.user._id
    });
    res.status(201).json(session);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }
    const session = await BowlingSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  } catch (error) {
    next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }
    const errorMessage = validateSession(req.body);
    if (errorMessage) return res.status(400).json({ message: errorMessage });

    const session = await BowlingSession.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json(session);
  } catch (error) {
    next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid session ID" });
    }
    const session = await BowlingSession.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });
    if (!session) return res.status(404).json({ message: "Session not found" });
    res.json({ message: "Session deleted" });
  } catch (error) {
    next(error);
  }
});

export default router;
