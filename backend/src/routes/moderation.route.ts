import { Router } from "express";
import { moderationController } from "../moderations/moderation/moderation.controller.js";

const router = Router();

router.post("/analyze", moderationController.analyze);
router.get("/health", moderationController.health);

export default router;
