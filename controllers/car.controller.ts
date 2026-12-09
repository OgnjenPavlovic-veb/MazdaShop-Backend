import type { Request, Response } from "express";
import Car from "../models/car.js";
import { imagePublicId, cloudinary } from "../confing/cloudinary.js";
import Color from "../models/color.js";
import Category from "../models/category.js";
import Wheels from "../models/wheels.js";
import Interior from "../models/interior.js";
import Package from "../models/package.js";
import Fuel from "../models/fuel.js";
import DriveType from "../models/driveType.js";
import { boolean } from "zod";

export const createCarModel = async (req: Request, res: Response) => {
    try {
        const { carModel, description, price, year, horsepower, engine, 
             interior, color, wheels, stock, fuel, driveType, 
             category, carPackage} = req.body;

        const [selectedColor, selectedCategory, selectedWheel, 
               selectedInterior, selectedPackage, selectedFuel, selectedDriveType] = await Promise.all([
            Color.findOne({ _id: color, isActive: true }),
            Category.findOne({ _id: category, isActive: true }),
            Wheels.findOne({ _id: wheels, isActive: true }),
            Interior.findOne({ _id: interior, isActive: true }),
            Package.findOne({ _id: carPackage, isActive: true }),
            Fuel.findOne({ _id: fuel, isActive: true }),
            DriveType.findOne({ _id: driveType, isActive: true })
        ]);
        
        if (!selectedColor || !selectedCategory || !selectedWheel || !selectedInterior || !selectedPackage || !selectedFuel || !selectedDriveType) {
            return res.status(400).json({ message: "Selected filter is not available." });
        }

        const images = (req.files as any[]).map((file) => file.path);
   
        const car = new Car({
                carModel, description, price, year, horsepower, engine, fuel: selectedFuel._id, 
                driveType: selectedDriveType._id,
                interior: selectedInterior._id, color: selectedColor._id, wheels: selectedWheel._id, stock, images,
                category: selectedCategory._id, carPackage: selectedPackage._id
        });

        await car.save();
       
        return res.status(201).json({ message: "Car created successfully.", car });

    } catch (err: any) {
        console.error("Error in 'createCarModel' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const deleteCarModel = async (req: Request, res: Response) => {
    try {
        const { carId } = req.params;
        const car = await Car.findById(carId);
        if (!car) return res.status(404).json({ message: "Car not found." });
        
        const images = car.images || [];

        for (const allImages of images) {
           const publicId = imagePublicId(allImages);
           await cloudinary.uploader.destroy(publicId);
        }
 
        const deletedCar = await Car.findByIdAndDelete(carId);
        
        return res.status(200).json({ message: "Car deleted successfully.", deletedCar });

    } catch (err: any) {
        console.error("Error in 'deleteCarModel' function, backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const carModelsList = async (req: Request, res: Response) => {
    try {
        const { search, categories, colors, wheels, interior, carPackage, fuel, driveType } = req.query;
        
        const searchWords = typeof search === "string" ?
        search.trim().split(/\s+/).filter(Boolean) : [];

        const getQueryArray = (value: unknown): string[] => {
            if (Array.isArray(value)) {
               return value.flatMap(v => typeof v === "string" ? v.split(",") : v).map(String).filter(boolean)
            }

            if (typeof value === "string" && value.trim() !== "") {
                return value.split(',').map(s => s.trim()).filter(Boolean);
            }
            return [];
        }

        const addArrayFilter = (filter: any, filed: string, values: string[]) => {
            if (values.length > 0) {
                filter[filed] = {
                   $in: values 
                }
            }
        }

        const selectedColor = getQueryArray(colors);
        const selectedCategories = getQueryArray(categories);
        const selectedWheels = getQueryArray(wheels)
        const selectedInteriors = getQueryArray(interior);
        const selectedPackages = getQueryArray(carPackage);
        const selectedFuel = getQueryArray(fuel);
        const selectedDriveType = getQueryArray(driveType);

        const filter: any = {};

        if (searchWords?.length > 0) {
            filter.$and = searchWords.map((word) => ({
                carModel: { $regex: word, $options: "i" }
            }));
        }

        addArrayFilter(filter, "color", selectedColor);
        addArrayFilter(filter, "category", selectedCategories);
        addArrayFilter(filter, "wheels", selectedWheels);
        addArrayFilter(filter, "interior", selectedInteriors);
        addArrayFilter(filter, "carPackage", selectedPackages);
        addArrayFilter(filter, "fuel", selectedFuel);
        addArrayFilter(filter, "driveType", selectedDriveType);

        const cars = await Car.find(filter).populate("color", "name")
            .populate("wheels", "name size brand")
            .populate("category", "name")
            .populate("fuel", "name")
            .populate("driveType", "name")
            .populate("interior", "name colors material")
            .populate("carPackage", "name price equipment")
            .populate({path: "carPackage", populate: {path: "equipment",model: "Equipment",select: "name price"}})
            .sort({ createdAt: -1 })

        return res.status(200).json({ cars });

    } catch (err: any) {
        console.error("Error in 'carModelsList' function, backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const editCarModel = async (req: Request, res: Response) => {
    try {
        const { carId } = req.params;
        const { carModel, description, price, interior, 
            year, horsepower, engine, fuel, driveType, 
            wheels, carPackage, stock, color, category, existingImages } = req.body;

        const car = await Car.findById(carId);
        if (!car) {
            return res.status(404).json({ message: "Car not found." });
        }
        
       let parsedExistingImages = car.images || [];
        if (existingImages) {
            try {
                parsedExistingImages = typeof existingImages === "string" ? JSON.parse(existingImages) : existingImages;
            } catch (e) {
                parsedExistingImages = car.images || [];
            }
        } 

        const oldImages = car.images || [];
        const deletedImages = oldImages.filter((oldImages) => !parsedExistingImages.includes(oldImages));

        for (const imagesUrl of deletedImages) {
            const publicId = imagePublicId(imagesUrl);
            await cloudinary.uploader.destroy(publicId);
        }

        const updateData: any = {};

        if (carModel !== undefined) updateData.carModel = carModel;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = price;
        if (interior !== undefined) updateData.interior = interior;
        if (wheels !== undefined) updateData.wheels = wheels;
        if (color !== undefined) updateData.color = color;
        if (carPackage !== undefined) updateData.carPackage = carPackage;
        if (stock !== undefined) updateData.stock = stock;
        if (category !== undefined) updateData.category = category;
        if (year !== undefined) updateData.year = year;
        if (horsepower !== undefined) updateData.horsepower = horsepower;
        if (engine !== undefined) updateData.engine = engine;
        if (fuel !== undefined) updateData.fuel = fuel;
        if (driveType !== undefined) updateData.driveType = driveType;
        
        const upluploadedFiles = (req.files as Express.Multer.File[] | undefined) ?? [];
        const images = upluploadedFiles.map((file) => file.path);
        
        updateData.images = [ ...(parsedExistingImages || []), ...images];

        const updateCar = await Car.findByIdAndUpdate(
            carId, updateData, { returnDocument: "after", runValidators: true }
        );

        if (!updateCar) {
            return res.status(404).json({ message: "Updated car not found." });
        }

        return res.status(200).json({ updateCar });
    } catch (err: any) {
        console.error("Error in 'editCarModel' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}
