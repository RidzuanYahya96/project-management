import { Router } from "express";
import {
    getUser,
    getUsers,
    getOrCreateCurrentUser,
    updateCurrentUser,
} from "../controllers/userController";
import { authenticateCognito } from "../middleware/authMiddleware";

const router = Router();

router.get("/", getUsers);
router.get("/me", authenticateCognito, getOrCreateCurrentUser);
router.put("/me", authenticateCognito, updateCurrentUser);
router.get("/:cognitoId", getUser);

export default router;