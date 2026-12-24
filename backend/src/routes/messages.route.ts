import { Router } from "express";
import { messageController } from "../controllers/messages.controller";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/", messageController.list);
router.get("/:id", messageController.getById);
router.post("/", authMiddleware, messageController.create);
router.patch("/:id", authMiddleware, messageController.update);
router.delete("/:id", authMiddleware, messageController.remove);

export default router;
