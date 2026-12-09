import type { Request,  Response } from "express";
import Package from "../models/package.js";

export const createPackage = async (req: Request, res: Response) => {
    try {
        const { name, description, equipment, price } = req.body;

        const newPackage = new Package({
            name, description, equipment, price
        });

        if (!newPackage) {
            return res.status(400).json({ message: "Package creation failed." });
        }
        await newPackage.save();
        return res.status(201).json({ newPackage }); 
    } catch (err: any) {
        console.error("Error in 'createPackage' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deletePackage = async (req: Request, res: Response) => {
    try {
        const { packageId } = req.params;
        const carPackage = await Package.findById(packageId);
        if (!carPackage) return res.status(404).json({ message: "carPackage not found." });
         
        const deletedPackage = await Package.findByIdAndDelete(packageId);
        if (!deletedPackage) {
            return res.status(400).json({ message: "Deleting the package failed." });
        }
        return res.status(200).json({ deletedPackage });

    } catch (err: any) {
        console.error("Error in 'deletePackage' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const editPackage = async (req: Request, res: Response) => {
    try {
        const { packageId } = req.params;
        const { name, description, equipment, price } = req.body;

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (equipment !== undefined) updateData.equipment = equipment;
        if (price !== undefined) updateData.price = price;

        const updatedPackage = await Package.findByIdAndUpdate(
            packageId, updateData, { returnDocument: "after", runValidators: true }
        );
 
        if (!updatedPackage) {
            return res.status(400).json({ message: "package update failed." });
        }
        return res.status(200).json({ updatedPackage });

    } catch (err: any) {
        console.error("Error in 'editPackage' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const packageList = async (req: Request,  res: Response) => {
    try {
        const { search } = req.query;
        const searchWords = typeof search === "string" ?
        search.trim().split(/\s+/).filter(Boolean) : [];

        const filter: any = {}

        if (searchWords.length > 0) {
            filter.$and = searchWords.map((word) => ({
                name: { $regex: word, $options: "i" }
            }));
        }

        const packages = await Package.find({
            ...filter,
            isActive: true
        }).populate("equipment").sort({ name: 1 });

        if (packages.length === 0) {
            return res.status(404).json({ meesage: "Packages not found." });
        }

        return res.status(200).json({ packages });
    } catch (err: any) {
        console.error("Error in 'packageList' function, backend.", err);
    }
}