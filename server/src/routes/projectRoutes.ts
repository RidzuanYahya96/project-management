import { Router } from "express";
import {
    createProject,
    getProjects,
    updateProject,
} from "../controllers/projectController";

const router = Router();

router.get("/", getProjects);
router.post("/", createProject);
router.patch("/:id", updateProject);

export default router;