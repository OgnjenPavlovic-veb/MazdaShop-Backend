import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";


const auth = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({ message: "Identification failed." });
    }

    const token = authHeader.split(" ")[1] as string;
    if (!token) {
        return res.status(401).json({ message: "Token missing." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET as string); 

        (req as any).userId = decoded;

        next();
    } catch (err) {
        console.error("Auth backend error.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export default auth;