import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const getProjects = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const projects = await prisma.project.findMany();
        res.json(projects);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving projects: ${error.message}`,
        });
    }
};

export const createProject = async (
    req: Request,
    res: Response
): Promise<void> => {
    const {
        name,
        description,
        status,
        startDate,
        endDate,
    } = req.body;

    try {
        const newProject = await prisma.project.create({
            data: {
                name,
                description,
                status: status ?? "Planning",
                startDate,
                endDate,
            },
        });

        res.status(201).json(newProject);
    } catch (error: any) {
        res.status(500).json({
            message: `Error creating project: ${error.message}`,
        });
    }
};

export const updateProject = async (
    req: Request,
    res: Response
): Promise<void> => {
    const id = Number(req.params.id);
    const { name, description, status, startDate, endDate } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
        res.status(400).json({ message: "Invalid project ID" });
        return;
    }

    if (
        name === undefined &&
        description === undefined &&
        status === undefined &&
        startDate === undefined &&
        endDate === undefined
    ) {
        res.status(400).json({ message: "No fields provided to update" });
        return;
    }

    const data: {
        name?: string;
        description?: string | null;
        status?: string;
        startDate?: Date | null;
        endDate?: Date | null;
    } = {};

    if (name !== undefined) {
        if (typeof name !== "string" || !name.trim()) {
            res.status(400).json({
                message: "Project name cannot be empty",
            });
            return;
        }

        data.name = name.trim();
    }

    if (description !== undefined) {
        if (description !== null && typeof description !== "string") {
            res.status(400).json({ message: "Invalid project description" });
            return;
        }

        data.description =
            typeof description === "string"
                ? description.trim()
                : null;
    }

    if (status !== undefined) {
        const validStatuses = [
            "Planning",
            "Active",
            "On Hold",
            "Completed",
        ];

        if (typeof status !== "string" || !validStatuses.includes(status)) {
            res.status(400).json({ message: "Invalid project status" });
            return;
        }

        data.status = status;
    }

    for (const [field, value] of Object.entries({ startDate, endDate })) {
        if (value === undefined) continue;

        if (value === null) {
            data[field as "startDate" | "endDate"] = null;
            continue;
        }

        if (typeof value !== "string" || isNaN(Date.parse(value))) {
            res.status(400).json({ message: `Invalid ${field}` });
            return;
        }

        data[field as "startDate" | "endDate"] = new Date(value);
    }

    try {
        const updatedProject = await prisma.project.update({
            where: { id },
            data,
        });

        res.json(updatedProject);
    } catch (error: any) {
        if (error.code === "P2025") {
            res.status(404).json({ message: "Project not found" });
            return;
        }

        res.status(500).json({
            message: `Error updating project: ${error.message}`,
        });
    }
};