import type { Request, Response } from "express";
import Equipment from "../models/equipment.js";

export const createEquipment = async (req: Request, res: Response) => {
    try {
        const { name, description, price } = req.body;

        const newEquipment = new Equipment({
            name, description, price
        });

        if (!newEquipment) {
            return res.status(400).json({ message: "Equipment creation failed." });
        }
        await newEquipment.save();
        return res.status(201).json({ newEquipment });

    } catch (err: any) {
        console.error("Error in 'createEquipment' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteEquipment = async (req: Request, res: Response) => {
    try {
        const { equipmentId } = req.params;
        const equipment = await Equipment.findById(equipmentId);
        if (!equipment) return res.status(404).json({ message: "Equipment not found." });

        const deletedEquipment = await Equipment.findByIdAndDelete(equipmentId);
        if (!deletedEquipment) {
            return res.status(400).json({ message: "Deleting the equipment failed." });
        }
        return res.status(200).json({ deletedEquipment });

    } catch (err: any) {
        console.error("Error in 'deleteEquipment' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const editEquipment = async (req: Request, res: Response) => {
    try {
        const { name, description, price } = req.body;
        const { equipmentId } = req.params;
        const equipment = await Equipment.findById(equipmentId);
        if (!equipment) return res.status(404).json({ message: "Equipment not found." });

        const updateData: any = {};

        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = price;
        
        const updatedEquipment = await Equipment.findByIdAndUpdate(
            equipmentId, updateData, { returnDocument: "after", runValidators: true }
        );

        return res.status(200).json({ updatedEquipment });

    } catch (err: any) {
        console.error("Error in 'editEquipment' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const equipmentList = async (req: Request, res: Response) => {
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

       const equipments = await Equipment.find({
          ...filter,
          isActive: true
       });

       if (equipments.length === 0) {
        return res.status(404).json({ message: "Equipments not found." })
       };

       return res.status(200).json({ equipments });
    } catch (err: any) {
        console.error("Error in 'equipmentList' function, backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}