import type { Request, Response } from "express";
import Color from "../models/color.js";

export const createColor = async (req: Request, res: Response) => {
    try {
        const { name, price } = req.body;

        const newColor = new Color({
            name, price
        });
        await newColor.save();
        return res.status(201).json({ newColor });

    } catch (err: any) {
        console.error("Error in 'createColor' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteColor = async (req: Request, res: Response) => {
    try {
        const { colorId } = req.params;
        const color = await Color.findById(colorId);
        if (!color) return res.status(404).json({ message: "Color not found." });

        const deletedColor = await Color.findByIdAndDelete(colorId);

        return res.status(200).json({ message: "Color deleted successfully.", deletedColor });

    } catch (err: any) {
        console.error("Error in 'deleteColor' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const editColor = async (req: Request, res: Response) => {
    try {
        const { name, price } = req.body;
        const { colorId } = req.params;

        const color = await Color.findById(colorId);
        if (!color) return res.status(404).json({ message: "Color not found." });

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (price !== undefined) updateData.price = price;

        const updatedColor = await Color.findByIdAndUpdate(
            colorId, updateData, { returnDocument: "after", runValidators: true }
        );

        if (!updatedColor) {
            return res.status(404).json({ message: "updatedColor not found." });
        }
        
        return res.status(200).json({ updatedColor });
    } catch (err: any) {
        console.error("Error in 'editColor', function.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const colorList = async (req: Request, res: Response) => {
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

        const colors = await Color.find({
            ...filter,
            isActive: true
        }).sort({ name: 1 });

        return res.status(200).json({ colors });

    } catch (err: any) {
        console.error("Error in 'colorList', function.", err);
        return res.status(500).json({ message: "Server error." });
    }
}