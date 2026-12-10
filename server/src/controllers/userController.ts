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
            });
        } catch (error: any) {
            // Retry with a unique fallback if the Cognito username
            // conflicts with an existing database username.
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
            });
        }

        res.json(user);
    } catch (error: any) {
        res.status(500).json({
            message: `Error retrieving or creating user: ${error.message}`,
        });
    }
};
