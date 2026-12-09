import type { Request, Response } from "express";
import Wheels from "../models/wheels.js";

export const createWheels = async (req: Request, res: Response) => {
    try {
        const { name, price, brand, size } = req.body;

        const newWheels = new Wheels({
            name, price, brand, size
        });
        await newWheels.save();
        return res.status(201).json({ newWheels });

    } catch (err: any) {
        console.error("Error in 'createWheels', backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteWheels = async (req: Request, res: Response) => {
    try {
        const { wheelsId } = req.params;
        const wheels = await Wheels.findById(wheelsId);
        if (!wheels) return res.status(404).json({ message: "Server error." });

        const deletedWheels = await Wheels.findByIdAndDelete(wheelsId);

        return res.status(200).json({ deletedWheels });

    } catch (err: any) {
        console.error("Error in 'deleteWheels', backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const editWheels = async (req: Request, res: Response) => {
    try {
        const { name, price, brand, size } = req.body;
        const { wheelsId } = req.params;
        const wheels = await Wheels.findById(wheelsId);
        if (!wheels) return res.status(404).json({ message: "Server error." });

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (price !== undefined) updateData.price = price;
        if (brand !== undefined) updateData.brand = brand;
        if (size !== undefined) updateData.size = size;

        const updatedWheels = await Wheels.findByIdAndUpdate(
            wheelsId, updateData, { returnDocument: "after", runValidators: true }
        );

        if (!updatedWheels) {
            return res.status(404).json({ message: "updatedWheels not found." });
        }
        return res.status(200).json({ updatedWheels });

    } catch (err: any) {
        console.error("Error in 'editWheels', backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const wheelsList = async (req: Request, res: Response) => {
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

        const carWheels = await Wheels.find({
            ...filter,
            isActive: true
        }).sort({ name: 1 });

        if (carWheels.length === 0) {
            return res.status(404).json({ message: "Wheels not found." });
        }

        return res.status(200).json({ carWheels });

    } catch (err: any) {
        console.error("Error in 'wheelsLis' funtion, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}