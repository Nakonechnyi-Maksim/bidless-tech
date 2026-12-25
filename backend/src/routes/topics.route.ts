import { Router } from "express";
import { topicController } from "../controllers/topics.controller";
import { messageController } from "../controllers/messages.controller";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/", topicController.list);
router.get("/:id", topicController.getById);
router.post("/", authMiddleware, topicController.create);
router.patch("/:id", authMiddleware, topicController.update);
router.delete("/:id", authMiddleware, topicController.remove);
router.get("/:id/messages", topicController.listMessages);
router.post("/:id/messages", authMiddleware, messageController.createForTopic);

export default router;
