// Editorial Workflow routes — ATLAS-011 M5
//
// All routes are read-only in Tranche A. Mutation routes (Mark Verified,
// PATCH extensions) are Tranche B scope.

import { Router, type IRouter } from "express";
import { EditorialRepository } from "../../repositories/editorial.repository.js";

const router: IRouter = Router();

// GET /editorial/queue
// Returns hospitals grouped by urgency for the Today's Work screen.
// Hospitals with at least one overdue or never-verified entity appear in the
// active queue; all-current hospitals are counted but not listed individually.
router.get("/editorial/queue", async (_req, res): Promise<void> => {
  try {
    const queue = await EditorialRepository.getQueue();
    res.json(queue);
  } catch (err) {
    console.error("[editorial] getQueue failed:", err);
    res.status(500).json({ error: "Failed to compute editorial queue" });
  }
});

export default router;
