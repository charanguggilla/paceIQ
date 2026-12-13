import { Router } from "express";
import BowlingSession from "../models/BowlingSession.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);

router.get("/summary", async (req, res, next) => {
  try {
    const sessions = await BowlingSession.find({ user: req.user._id });
    const totalBalls = sessions.reduce((sum, s) => sum + s.oversCompleted * 6 + s.ballsInOver, 0);
    const totalRuns = sessions.reduce((sum, s) => sum + s.runsConceded, 0);
    const totalWickets = sessions.reduce((sum, s) => sum + s.wickets, 0);
    const totalOvers = totalBalls / 6;

    res.json({
      sessionCount: sessions.length,
      totalBalls,
      oversDisplay: `${Math.floor(totalBalls / 6)}.${totalBalls % 6}`,
      totalRuns,
      totalWickets,
      economy: totalOvers ? Number((totalRuns / totalOvers).toFixed(2)) : 0,
      bowlingAverage: totalWickets ? Number((totalRuns / totalWickets).toFixed(2)) : null,
      bowlingStrikeRate: totalWickets ? Number((totalBalls / totalWickets).toFixed(2)) : null,
      averageFatigue: sessions.length
        ? Number((sessions.reduce((sum, s) => sum + s.fatigue, 0) / sessions.length).toFixed(1))
        : null
    });
  } catch (error) {
    next(error);
  }
});

export default router;
