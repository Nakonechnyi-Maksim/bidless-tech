import { Router } from "express";
import { userController } from "../controllers/users.controller";
import { authMiddleware } from "../middlewares/auth";

const router = Router();

router.get("/", authMiddleware, userController.list);
router.get("/:id", authMiddleware, userController.getById);
router.post("/", userController.create);
router.patch("/:id", authMiddleware, userController.update);
router.delete("/:id", authMiddleware, userController.remove);

export default router;
