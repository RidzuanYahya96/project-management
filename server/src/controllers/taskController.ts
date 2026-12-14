import { Request, Response } from "express";
//import { PrismaClient } from "@prisma/client";
import prisma from "../lib/prisma";

//const prisma = new PrismaClient();

export const getTasks = async (
    req: Request,
    res: Response
): Promise<void> => {
    const { projectId } = req.query;

    try {
        const tasks = await prisma.task.findMany({
            where: projectId
                ? { projectId: Number(projectId) }
                : {},
            include: {
                author: true,
                assignee: true,
                comments: true,
                attachments: true,
                project: true,
            },
            orderBy: {
                startDate: "asc",
            },
        });

        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving tasks: ${error.message}`,
        });
    }
};

export const createTask = async (
    req: Request,
    res: Response
): Promise<void> => {
    const {
        title,
        description,
        status,
        priority,
        tags,
        startDate,
        dueDate,
        points,
        projectId,
        authorUserId,
        assignedUserId,
    } = req.body;
    try {
        const newTask = await prisma.task.create({
            data: {
                title,
                description,
                status,
                priority,
                tags,
                startDate,
                dueDate,
                points,
                projectId,
                authorUserId,
                assignedUserId,
            },
        });
        res.status(201).json(newTask);
    } catch (error: any) {
        res.status(500).json({ message: `Error creating task: ${error.message} ` });
    }
}

export const updateTaskStatus = async (
    req: Request,
    res: Response
): Promise<void> => {
    const {taskId} = req.params;
    const {status} = req.body;
    try {
        const updateTask = await prisma.task.update({
            where: {
                id: Number(taskId),
            },
            data: {
                status: status,
            },
        });
        res.json(updateTask);
    } catch (error: any) {
        res.status(500).json({ message: `Error updating task: ${error.message} ` });
    }
}

export const updateTask = async (
    req: Request,
    res: Response
): Promise<void> => {
    const taskId = Number(req.params.taskId);

    if (!Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ message: "Invalid task ID" });
        return;
    }

    const {
        title,
        description,
        status,
        priority,
        tags,
        startDate,
        dueDate,
        points,
        projectId,
        assignedUserId,
    } = req.body;

    if (title !== undefined && !String(title).trim()) {
        res.status(400).json({ message: "Task title cannot be empty" });
        return;
    }

    // Only update fields that were included in the request.
    const data: any = {};

    if (title !== undefined) data.title = String(title).trim();
    if (description !== undefined) data.description = description;
    if (status !== undefined) data.status = status;
    if (priority !== undefined) data.priority = priority;
    if (tags !== undefined) data.tags = tags;

    if (startDate !== undefined) {
        data.startDate = startDate ? new Date(startDate) : null;
    }

    if (dueDate !== undefined) {
        data.dueDate = dueDate ? new Date(dueDate) : null;
    }

    if (points !== undefined) {
        data.points = points === "" || points === null
            ? null
            : Number(points);
    }

    if (projectId !== undefined) {
        const parsedProjectId = Number(projectId);

        if (!Number.isInteger(parsedProjectId) || parsedProjectId <= 0) {
            res.status(400).json({ message: "Invalid project ID" });
            return;
        }

        data.projectId = parsedProjectId;
    }

    if (assignedUserId !== undefined) {
        data.assignedUserId =
            assignedUserId === "" || assignedUserId === null
                ? null
                : Number(assignedUserId);
    }

    if (Object.keys(data).length === 0) {
        res.status(400).json({ message: "No task fields provided" });
        return;
    }

    try {
        const updatedTask = await prisma.task.update({
            where: { id: taskId },
            data,
            include: {
                author: true,
                assignee: true,
                comments: true,
                attachments: true,
                project: true,
            },
        });

        res.json(updatedTask);
    } catch (error: any) {
        if (error.code === "P2025") {
            res.status(404).json({ message: "Task not found" });
            return;
        }

        res.status(500).json({
            message: `Error updating task: ${error.message}`,
        });
    }
};

export const deleteTask = async (
    req: Request,
    res: Response
): Promise<void> => {
    const taskId = Number(req.params.taskId);

    if (!Number.isInteger(taskId) || taskId <= 0) {
        res.status(400).json({ message: "Invalid task ID" });
        return;
    }

    try {
        await prisma.task.delete({
            where: { id: taskId },
        });

        res.json({ message: "Task deleted successfully" });
    } catch (error: any) {
        if (error.code === "P2025") {
            res.status(404).json({ message: "Task not found" });
            return;
        }

        res.status(500).json({
            message: `Error deleting task: ${error.message}`,
        });
    }
};

export const getUserTasks = async (
    req: Request,
    res: Response
): Promise<void> => {
    const userId = Number(req.params.userId);

    if (!Number.isInteger(userId) || userId <= 0) {
        res.status(400).json({ message: "Invalid user ID" });
        return;
    }

    try {
        // Find the user's team.
        const user = await prisma.user.findUnique({
            where: { userId },
            select: { teamId: true },
        });

        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        // No team means there are no team project tasks to retrieve.
        if (user.teamId === null) {
            res.json([]);
            return;
        }

        // Retrieve all tasks belonging to projects associated with the team.
        const tasks = await prisma.task.findMany({
            where: {
                project: {
                    projectTeams: {
                        some: {
                            teamId: user.teamId,
                        },
                    },
                },
            },
            include: {
                author: true,
                assignee: true,
                comments: true,
                attachments: true,
                project: true,
            },
            orderBy: {
                startDate: "asc",
            },
        });

        res.json(tasks);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving user's tasks: ${error.message}`,
        });
    }
};