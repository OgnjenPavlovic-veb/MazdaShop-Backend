import type { Request, Response } from "express";
import HeroSlider from "../models/heroSlider.js";
import { imagePublicId, cloudinary } from "../confing/cloudinary.js";

export const getHeroImages = async (req: Request, res: Response) => {
    try {
        const heroImages = await HeroSlider.find().sort({ createdAt: -1 });
        return res.status(200).json({ heroImages });

    } catch (err: any) {
        console.error("Error in 'getHeroImages' function,  backend.", err)
        return res.status(500).json({ message: "Server error." });
    }
}

export const addNewHeroImage = async (req: Request, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Image is required."})
        }

        const imageUrl = req.file.path;
        const publicId = imagePublicId(imageUrl);

        const newImage = new HeroSlider({ imageUrl, publicId });
        await newImage.save();
        return res.status(201).json({ message: "Hero image added successfully.", newImage });

    } catch (err: any) {
        console.error("Error in 'addNewHeroImage' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteHeroImage = async (req: Request, res: Response) => {
    try {
        const { id } = req.params;
        const imageDoc = await HeroSlider.findById(id);
        if (!imageDoc) return res.status(404).json({ message: "Image not found." });

        await cloudinary.uploader.destroy(imageDoc.publicId);
        await HeroSlider.findByIdAndDelete(id);

        return res.status(200).json({ message: "Hero image deleted successfully." });
    } catch (err: any) {
        console.error("Error in 'deleteHeroImage' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}