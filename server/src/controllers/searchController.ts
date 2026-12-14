import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const search = async (
    req: Request,
    res: Response
): Promise<void> => {
    const query = String(req.query.query ?? "").trim();

    if (!query) {
        res.json({
            tasks: [],
            projects: [],
            users: [],
        });
        return;
    }

    try {
        const [tasks, projects, users] = await Promise.all([
            prisma.task.findMany({
                where: {
                    OR: [
                        { title: { contains: query, mode: "insensitive" } },
                        { description: { contains: query, mode: "insensitive" } },
                    ],
                },
                include: {
                    project: {
                        select: {
                            id: true,
                            name: true,
                        },
                    },
                    author: true,
                    assignee: true,
                    _count: {
                        select: {
                            attachments: true,
                            comments: true,
                        },
                    },
                },
            }),

            prisma.project.findMany({
                where: {
                    OR: [
                        { name: { contains: query, mode: "insensitive" } },
                        { description: { contains: query, mode: "insensitive" } },
                    ],
                },
                include: {
                    tasks: {
                        select: {
                            id: true,
                            status: true,
                        },
                    },
                    projectTeams: {
                        include: {
                            team: {
                                include: {
                                    user: {
                                        select: {
                                            userId: true,
                                            username: true,
                                            profilePictureUrl: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            }),

            prisma.user.findMany({
                where: {
                    username: { contains: query, mode: "insensitive" },
                },
                include: {
                    team: true,
                    _count: {
                        select: {
                            authoredTasks: true,
                            assignedTasks: true,
                            taskAssignments: true,
                        },
                    },
                },
            }),
        ]);

        const enrichedProjects = projects.map((project) => {
            const members = new Map();

            project.projectTeams.forEach((projectTeam) => {
                projectTeam.team.user.forEach((user) => {
                    members.set(user.userId, user);
                });
            });

            return {
                ...project,
                totalTasks: project.tasks.length,
                completedTasks: project.tasks.filter(
                    (task) => task.status === "Completed"
                ).length,
                memberCount: members.size,
                members: Array.from(members.values()),
                projectTeams: undefined,
            };
        });

        res.json({
            tasks,
            projects: enrichedProjects,
            users,
        });
    } catch (error: unknown) {
        console.error("Error performing search:", error);

        res.status(500).json({
            message: "Error performing search.",
        });
    }
};