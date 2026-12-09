import type { Request, Response, NextFunction } from "express";
import User from "../models/user.js";

const admin = async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = (req as any).userId;
    if (!userId) return res.status(401).json({ message: "Authentication required." });

    const user = await User.findById(userId);
    
    try {
        if (!user || user.role !== "admin") {
            return res.status(403).json({ message: "Only admin is allowed access." });
        }

        next();

    } catch (err) {
        console.error("Error in admin middleware", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export default admin;