import type { Request, Response } from "express";
import Category from "../models/category.js";

export const createCategory = async ( req: Request, res: Response ) => {
    try {
        const { name } = req.body;

        const newCategory = new Category({ name });
        if (!newCategory) {
            return res.status(400).json({ message: "Failed to create category." });
        }
        await newCategory.save();
        return res.status(201).json({ newCategory });

    } catch (err: any) {
        console.error("Error in 'createCategory' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteCategory = async (req: Request, res: Response) => {
    try {
        const { categoryId } = req.params;
        const category = await Category.findById(categoryId);
        if (!category) return res.status(404).json({ message: "Categoru not found." });
        
        const deletedCategory = await Category.findByIdAndDelete(categoryId);
        if (!deletedCategory) {
            return res.status(400).json({ message: "Failed to delete category" });
        } 
        return res.status(200).json({ deletedCategory });  
    } catch (err: any) {
        console.error("Error in 'deleteCategory' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const editCategory = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;
        const { categoryId } = req.params;
        const category = await Category.findById(categoryId);
        if (!category) return res.status(404).json({ message: "Categoru not found." });
        
        const updateData: any = {};

        if (name !== undefined) updateData.name = name;

        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId, updateData, { returnDocument: "after", runValidatorsZ: true }
        );
        if (!updatedCategory) {
            return res.status(400).json({ message: "Category update failed." });
        }
        return res.status(200).json({ updatedCategory });

    } catch (err: any) {
        console.error("Error in 'editCategory' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const categoryList = async (req: Request, res: Response) => {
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

        const categories = await Category.find({ 
            ...filter,
            isActive: true
         }).sort({ name: 1 });

         if (categories.length === 0) {
            return res.status(404).json({ message: "Categories not found." });
         } 

         return res.status(200).json({ categories });

    } catch (err: any) {
        console.error("Error in 'categoryList' function, backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}