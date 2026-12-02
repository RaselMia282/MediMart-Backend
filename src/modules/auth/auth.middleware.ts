import { Request, Response, NextFunction } from "express";
import { JwtPayload } from "jsonwebtoken";
import config from "../../config";
import { prisma } from "../../lib/prisma";
import { catchAsync } from "../../utils/catchAsync";
import { jwtUtilis } from "../../utils/jwt";
import { Roles } from "../../generated/prisma/client";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email: string;
        role: Roles;
      };
    }
  }
}

export const auth = (...requiredRoles: Roles[]) => {
  return catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const token = req.cookies?.accessToken
      ? req.cookies.accessToken
      : req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : req.headers.authorization;

    if (!token) {
      throw new Error(
        "You are not logged in. Please log in to access this resource",
      );
    }

    const verifyToken = jwtUtilis.verifyToken(
      token,
      config.jwt_access_secret as string,
    ) as JwtPayload;

    if (!verifyToken || !verifyToken.email) {
      throw new Error("Invalid token");
    }

    const user = await prisma.user.findUnique({
      where: { email: verifyToken.email },
      include: { role: true },
    });

    if (!user) {
      throw new Error("User not found");
    }

    if (user.status === "BLOCKED") {
      throw new Error("Your account has been blocked");
    }

    if (user.status === "DELETED" || user.deletedAt) {
      throw new Error("Your account has been deleted");
    }

    const userRole = user.role.name as Roles;

    if (requiredRoles.length > 0 && !requiredRoles.includes(userRole)) {
      throw new Error(
        "You are forbidden. You are not eligible to access this route",
      );
    }

    req.user = {
      id: user.id,
      email: user.email,
      role: userRole,
    };

    next();
  });
};
