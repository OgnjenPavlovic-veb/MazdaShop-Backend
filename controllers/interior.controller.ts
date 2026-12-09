import type { Request, Response } from "express";
import Interior from "../models/interior.js";

export const createInterior = async (req: Request, res: Response) => {
    try {
        const { name, colors, material, price } = req.body;

        const newInterior = new Interior({
            name, colors, material, price
        });
        if (!newInterior) {
            return res.status(400).json({ message: "The created interior failed." });
        }
        await newInterior.save();
        return res.status(201).json({ newInterior });

    } catch (err: any) {
        console.log("Error in 'createInterior' function, backend.", err);
        return res.status(500).json({ messgae: "Server error." });
    }
}

export const deleteInterior = async (req: Request, res: Response) => {
    try {
        const { interiorId } = req.params;
        const interior = await Interior.findById(interiorId);
        if (!interior) return res.status(404).json({ message: "Interior not found." });

        const deletedInterior = await Interior.findByIdAndDelete(interiorId);
        if (!deletedInterior) {
            return res.status(400).json({ message: "Interior deletion failed." });
        }
        return res.status(200).json({ deletedInterior });

    } catch (err: any) {
        console.log("Error in 'deleteInterior' function, backend.", err);
        return res.status(500).json({ messgae: "Server error." });
    }
}

export const ediiInterior = async (req: Request, res: Response) => {
    try {
        const { interiorId } = req.params;
        const { name, colors, material, price } = req.body;
        const interior = await Interior.findById(interiorId);
        if (!interior) return res.status(404).json({ message: "Interior not found." });

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (colors !== undefined) updateData.colors = colors;
        if (material !== undefined) updateData.material = material;
        if (price !== undefined) updateData.price = price;

        const updatedInterior = await Interior.findByIdAndUpdate(
            interiorId, updateData, { returnDocument: "after", runValidators: true }
        );
        return res.status(200).json({ updatedInterior });

    } catch (err: any) {
        console.log("Error in 'ediiInterior' function, backend.", err);
        return res.status(500).json({ messgae: "Server error." });
    }
}

export const interiorList = async (req: Request, res: Response) => {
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

         const interiors = await Interior.find({
            ...filter,
            isActive: true
         }).populate("colors").sort({ name: 1 });

         if (interiors.length === 0) {
             return res.status(404).json({ message: "Interior not found." });
         }

         return res.status(200).json({ interiors });
    } catch (err: any) {
        console.error("Error in 'interiorList' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}