import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "@repo/backend-common/config";

declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export const middleware = (req: Request, res: Response, next: NextFunction) => {
    const token = req.headers["authorization"] ?? "";

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (typeof decoded === "string" || typeof decoded.userId !== "string") {
            res.status(403).json({
                message: "Unauthorized"
            });
            return;
        }

        req.userId = decoded.userId;
        next();
    } catch {
        res.status(403).json({
            message: "Unauthorized"
        });
    }
}

// how can you update the structure of the request object in express