import "dotenv/config";
import { Request, Response, NextFunction } from "express";
import { CognitoJwtVerifier } from "aws-jwt-verify";

const verifier = CognitoJwtVerifier.create({
  userPoolId: process.env.COGNITO_USER_POOL_ID || "",
  tokenUse: "access",
  clientId: process.env.COGNITO_CLIENT_ID || "",
});

export const authenticateCognito = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith("Bearer ")) {
    res.status(401).json({ message: "Authentication required" });
    return;
  }

  const token = authorization.slice(7);

  try {
    const payload = await verifier.verify(token);

    res.locals.cognitoUser = {
      sub: payload.sub,
      username: payload.username,
    };

    next();
  } catch {
    res.status(401).json({ message: "Invalid or expired access token" });
  }
};
