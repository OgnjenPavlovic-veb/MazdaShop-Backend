import type { Request, Response } from "express";
import User from "../models/user.js";
import bcrypt from "bcryptjs";
import Jwt from "jsonwebtoken";


export const register = async (req: Request, res: Response) => {
    try {
        const { firstName, lastName, email, password } = req.body;
        
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ meesage: "The user already exists."})
        }

        const hashed = await bcrypt.hash(password, 10);

        const user = new User({
            firstName, lastName, email, password: hashed
        });

        await user.save();
        const token = Jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "7d"});
        
        res.status(201).json({
            message: "Successfully registered.",
            token,
            user: { firstName: user.firstName, lastName: user.lastName, email: user.email, userId: user._id, role: user.role }
        });

    } catch (err) {
        console.error("Error in register/backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const login = async (req: Request, res: Response) => {
    try {
        const { email , password } = req.body;
        
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(401).json({ message: "Incorrect password." });
        }

        const token = Jwt.sign({ userId: user._id, role: user.role }, process.env.JWT_SECRET as string, { expiresIn: "7d" });

        return res.status(200).json({
            message: "Successfully logged in.",
            token,
            user: { firstName: user.firstName, lastName: user.lastName, email: user.email, userId: user._id, role: user.role }
        });

    } catch (err) {
        console.error("Error in login/backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const me = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const user = await User.findById(userId).select("-password");
        if (!user) return res.status(404).json({ message: "User not found." });
        
        res.status(200).json(user);
    } catch (err) {
        console.error("Error in 'me' function, backend", err);
        return res.status(500).json({ message: " Server error." });
    }
}

export const updateProfile = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const { firstName, lastName } = req.body;

        const updateData: any = {};

        if (firstName !== undefined) updateData.firstName = firstName;
        if (lastName !== undefined) updateData.lastName = lastName;
        
        const user = await User.findByIdAndUpdate(
            userId, updateData, { returnDocument: "after", runValidators: true }
        ).select("-password");

        return res.status(200).json({ user });

    } catch (err: any) {
        console.error("Error in 'updateProfile' dunction, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const changePassword = async (req: Request, res: Response) => {
    try {
        const { userId }  = (req as any).userId;
        const { currentPassword, newPassword } = req.body;

        const user = await User.findById(userId);

        if (!user) return res.status(404).json({ message: "User not found." });

        const isPasswordCorrect = await bcrypt.compare(currentPassword, user.password);
        if (!isPasswordCorrect) return res.status(400).json({ message: "Current password is incorrent." });

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({ message: "Password successfully changed." });
         
    } catch (err: any) {
        console.error("Error in 'changePassword' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}