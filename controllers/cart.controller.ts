import type { Request, Response } from "express";
import Cart from "../models/cart.js";
import Car from "../models/car.js";
import { Types } from "mongoose";

export const addToCart = async (req: Request, res: Response) => {
    try {
        const { carId, quantity = 1 } = req.body;
        const { userId } = (req as any).userId;

        if (!Types.ObjectId.isValid(carId)) {
            return res.status(400).json({ message: "Invalid car ID." });
        }

        const car = await Car.findById(carId);
        if (!car) return res.status(404).json({ message: "Car not found." });

        if (!Number.isInteger(quantity) || quantity < 1) {
            return res.status(400).json({ message: "Invalid quantity." });
        }

        let cart = await Cart.findOne({ user: userId });

        if (!cart) {
            cart = await Cart.create({
                user: userId,
                items: []
            })
        }

        const existingItem = cart.items.find(
          item => item.car.toString() === carId
        );

        const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;
        if (newQuantity > car.stock) {
            return res.status(400).json({ message: "Not enough cars in stock." });
        }

        if (existingItem) {
            existingItem.quantity = newQuantity
        } else {
            cart.items.push({ car: carId, quantity });
        }

        await cart.save();

        return res.status(200).json({ message: "Car added to cart successfully.", cart });

    } catch (err: any) {
        console.error("Error in 'addToCart' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const getMyCart = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;

        const cart = await Cart.findOne({ user: userId }).populate("items.car");
        if (!cart) return res.status(404).json({ message: "Cart not found." });

        return res.status(200).json({ cart });

    } catch (err: any) {
        console.error("Error in 'getMyCart' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const updateCart = async (req: Request, res: Response) => {
    try {
        const { carId } = req.params;
        const { quantity } = req.body;
        const { userId } = (req as any).userId;
        
        if (typeof carId !== "string" || !Types.ObjectId.isValid(carId)) {
            return res.status(400).json({ message: "Invalid car ID." });
        }

        if (!Number.isInteger(quantity) || quantity < 0) {
            return res.status(400).json({ message: "Quantity must be a non-negative integer." });
        }

        const cart = await Cart.findOne({ user: userId });

        if (!cart) return res.status(404).json({ message: "Cart not found." });

        const itemIndex = cart.items.findIndex(
            item => item.car.toString() === carId
        );
    
        if (itemIndex === -1) {
            return res.status(404).json({ message: "Car not found in cart." });
        }

        if (quantity === 0) {
            cart.items.splice(itemIndex, 1);

            await cart.save();
            return res.status(200).json({ message: "Car removed from cart successfully.", cart });
        }

        const car = await Car.findById(carId);
        if (!car) return res.status(404).json({ message: "Car not found." });

        if (quantity > car.stock) {
            return res.status(400).json({ message: "Not enough cars in stock." });
        }

        cart.items[itemIndex]!.quantity = quantity;

        await cart.save();
        return res.status(200).json({ message: "Cart updated successfully.", cart });

    } catch (err: any) {
        console.error("Error in 'updateCart' function, backend.", err)
        return res.status(500).json({ message: "Server error." });
    }
}

export const removeFromCart = async (req: Request, res: Response) => {
    try {
        const { carId } = req.params;
        const { userId } = (req as any).userId;

        if (typeof carId !== "string" || !Types.ObjectId.isValid(carId)) {
            return res.status(400).json({ message: "Invalid car ID." });
        }

        const cart = await Cart.findOne({ user: userId });
        if (!cart) return res.status(404).json({ message: "Cart not found." });

        const itemIndex = cart.items.findIndex(
            item => item.car.toString() === carId
        );

        if (itemIndex === -1) {
            return res.status(404).json({ message: "Car not found in cart." });
        }

        cart.items.splice(itemIndex, 1);

        await cart.save();
        return res.status(200).json({ message: "Car removed from cart successfully.", cart });

    } catch (err: any) {
        console.error("Error in 'removeFromCart' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const clearCart = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const cart = await Cart.findOne({ user: userId });
        if (!cart) return res.status(404).json({ message: "Cart not found" });

        cart.items = [];
        await cart.save();

        return res.status(200).json({ message: "Cart cleared successfully.", cart });

    } catch (err: any) {
        console.error("Error in 'clearCart' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}
