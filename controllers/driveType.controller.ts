import type { Request, Response } from "express";
import DriveType from "../models/driveType.js";

export const createDriveType = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;
        
        const driveType = new DriveType({ name });
        await driveType.save();
        return res.status(201).json({ driveType });
 
    } catch (err: any) {
        console.error("Error in 'createDriveType' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteDriveType = async (req: Request, res: Response) => {
    try {
        const { driveTypeId } = req.params;
        const driveType = await DriveType.findById(driveTypeId);
        if (!driveType) return res.status(404).json({ message: "Drive Type not fonud." });

        const deletedDriveType = await DriveType.findByIdAndDelete(driveTypeId);

        return res.status(200).json({ deletedDriveType });

    } catch (err: any) {
        console.error("Error in 'deleteDriveType' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const updateDriveType = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;
        const { driveTypeId } = req.params;
        const driveType = await DriveType.findById(driveTypeId);
        if (!driveType) return res.status(404).json({ message: "Drive Type not fonud." });

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;

        const updatedDriveType = await DriveType.findByIdAndUpdate(
            driveTypeId, updateData, { returnDocument: "after", runValidators: true }
        );

        if (!updatedDriveType) {
            return res.status(404).json({ message: "Updated Drive Type not found." });
        }

        return res.status(200).json({ updatedDriveType });

    } catch (err: any) {
        console.error("Error in 'updateDriveType' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const driveTypeList = async (req: Request, res: Response) => {
    try {
        const { search } = req.query;
        const searchWords = typeof search === "string" ? 
        search.trim().split(/\s+/).filter(Boolean) : [];

        const filter: any = {};
         
        if (searchWords.length > 0) {
            filter.$and = searchWords.map((word) => ({
                name: { $regex: word, $options: "i" }
            }));
        }

        const driveType = await DriveType.find({
            ...filter,
            isActive: true
        }).sort({ name: 1 });

        return res.status(200).json({ driveType });

    } catch (err: any) {
        console.error("Error in 'driveTypeList' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}