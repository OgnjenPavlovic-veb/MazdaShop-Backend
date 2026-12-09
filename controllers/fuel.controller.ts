import type { Request, Response } from "express";
import Fuel from "../models/fuel.js";

export const createFuel = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;

        const fuel = new Fuel({ name });

        await fuel.save();
        return res.status(201).json({ fuel });

    } catch (err: any) {
        console.error("Error in 'createFuel' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteFuel = async (req: Request, res: Response) => {
    try {
        const { fuelId } = req.params;
        const fuel = await Fuel.findById(fuelId);
        if (!fuel) return res.status(404).json({ message: "Fuel not found." });

        const deletedFuel = await Fuel.findByIdAndDelete(fuelId);

        return res.status(200).json({ message: "Fuel deleted.", deletedFuel });

    } catch (err: any) {
        console.error("Error in 'deleteFuel' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const updateFuel = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;
        const { fuelId } = req.params;
        const fuel = await Fuel.findById(fuelId);
        if (!fuel) return res.status(404).json({ message: "Fuel not found." });

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;

        const updatedFuel = await Fuel.findByIdAndUpdate(
            fuelId, updateData, { returnDocument: "after", runValidators: true }
        );

        if (!updatedFuel) {
            return res.status(404).json({ message: "UpdatedFuel not found." });
        }

        return res.status(200).json({ updatedFuel });

    } catch (err: any) {
        console.error("Error in 'updateFuel' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const fuelList = async (req: Request, res: Response) => {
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

        const fuel = await Fuel.find({
            ...filter,
            isActive: true
        }).sort({ name: 1 });

        return res.status(200).json({ fuel });

    } catch (err: any) {
        console.error("Error in 'fuelList' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}
