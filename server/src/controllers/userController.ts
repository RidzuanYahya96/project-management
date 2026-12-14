import { Request, Response } from "express";
import prisma from "../lib/prisma";

export const getUsers = async (
    req: Request,
    res: Response
): Promise<void> => {
    try {
        const users = await prisma.user.findMany();
        res.json(users);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving users: ${error.message}`,
        });
    }
};

export const getUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const { cognitoId } = req.params;

    if (typeof cognitoId !== "string") {
        res.status(400).json({ message: "Invalid Cognito ID" });
        return;
    }

    try {
        const user = await prisma.user.findUnique({
            where: { cognitoId },
        });

        if (!user) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        res.json(user);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving user: ${error.message}`,
        });
    }
};

export const getOrCreateCurrentUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const cognitoUser = res.locals.cognitoUser as {
        sub: string;
        username?: string;
    };

    try {
        const username = cognitoUser.username || `cognito-${cognitoUser.sub}`;

        let user;

        try {
            user = await prisma.user.upsert({
                where: { cognitoId: cognitoUser.sub },
                update: {},
                create: {
                    cognitoId: cognitoUser.sub,
                    username,
                    profilePictureUrl: "i1.jpg",
                },
                include: {
                    team: true,
                },
            });
        } catch (error: any) {
            if (error.code !== "P2002") {
                throw error;
            }

            user = await prisma.user.upsert({
                where: { cognitoId: cognitoUser.sub },
                update: {},
                create: {
                    cognitoId: cognitoUser.sub,
                    username: `cognito-${cognitoUser.sub}`,
                    profilePictureUrl: "i1.jpg",
                },
                include: {
                    team: true,
                },
            });
        }

        res.json(user);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving or creating user: ${error.message}`,
        });
    }
};

export const updateCurrentUser = async (
    req: Request,
    res: Response
): Promise<void> => {
    const cognitoUser = res.locals.cognitoUser as {
        sub: string;
    };

    const { username, profilePictureUrl } = req.body ?? {};

    const data: {
        username?: string;
        profilePictureUrl?: string | null;
    } = {};

    if (username !== undefined) {
        if (
            typeof username !== "string" ||
            username.trim().length < 3 ||
            username.trim().length > 30
        ) {
            res.status(400).json({
                message: "Username must be between 3 and 30 characters.",
            });
            return;
        }

        data.username = username.trim();
    }

    if (profilePictureUrl !== undefined) {
        if (
            profilePictureUrl !== null &&
            (typeof profilePictureUrl !== "string" ||
                profilePictureUrl.length > 2048)
        ) {
            res.status(400).json({
                message: "Invalid profile picture URL.",
            });
            return;
        }

        data.profilePictureUrl =
            typeof profilePictureUrl === "string"
                ? profilePictureUrl.trim() || null
                : null;
    }

    if (Object.keys(data).length === 0) {
        res.status(400).json({
            message: "No valid profile fields provided.",
        });
        return;
    }

    try {
        const updatedUser = await prisma.user.update({
            where: {
                cognitoId: cognitoUser.sub,
            },
            data,
        });

        res.json({
            message: "Profile updated successfully.",
            user: updatedUser,
        });
    } catch (error: unknown) {
        const prismaError = error as { code?: string };

        if (prismaError.code === "P2002") {
            res.status(409).json({
                message: "That username is already taken.",
            });
            return;
        }

        if (prismaError.code === "P2025") {
            res.status(404).json({
                message: "User not found.",
            });
            return;
        }

        console.error("Error updating user:", error);

        res.status(500).json({
            message: "Error updating profile.",
        });
    }
};