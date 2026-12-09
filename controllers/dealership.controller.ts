import type { Request, Response } from "express";
import Dealership from "../models/dealership.js";

export const createShop = async (req: Request, res: Response) => {
    try {
        const { name, city, address, phone, email, workingHours } = req.body;

        const shop = new Dealership({
            name, city, address, phone, email, workingHours
        });
        await shop.save(); 
        return res.status(201).json({ shop });

    } catch (err: any) {
        console.error("Error in 'createShop' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteShop = async (req: Request, res: Response) => {
    try {
        const { shopId } = req.params;
        const shop = await Dealership.findById(shopId);
        if (!shop) return res.status(404).json({ message: "The car shop was not found." });

        const deletedShop = await Dealership.findByIdAndDelete(shopId);

        return res.status(200).json({ deletedShop });

    } catch (err: any) {
        console.error("Error in 'deleteShop' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const updateShop = async (req: Request, res: Response) => {
    try {
        const { shopId } = req.params;
        const shop = await Dealership.findById(shopId);
        if (!shop) return res.status(404).json({ message: "The car shop was not found." });

        const { name, city, address, phone, email, workingHours } = req.body;

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (city !== undefined) updateData.city = city;
        if (address !== undefined) updateData.address = address;
        if (phone !== undefined) updateData.phone = phone;
        if (email !== undefined) updateData.email = email;
        if (workingHours !== undefined) updateData.workingHours = workingHours;

        const updatedShop = await Dealership.findByIdAndUpdate(
            shopId, updateData, { returnDocument: "after", runValidators: true }
        );

        return res.status(200).json({ updatedShop });

    } catch (err: any) {
        console.error("Error in 'updateShop' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const shopList = async (req: Request, res: Response) => {
    try {
        const { search } = req.query;
        const searchWords = typeof search === "string" ?
        search.trim().split(/\s+/).filter(Boolean) : [];

        const filter: any = {};

        if (searchWords.length > 0) {
            filter.$and = searchWords.map((word) => ({
              $or: [  
                {name: { $regex: word, $options: "i" }},
                {city: { $regex: word, $options: "i" }},
                {address: { $regex: word, $options: "i" }}
              ]
            }));
        }

        const shops = await Dealership.find({
            ...filter,
            isActive: true
        }).sort({ name: 1 });

        return res.status(200).json({ shops });

    } catch (err: any) {
        console.error("Error in 'shopList' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}