
import Wheels from "../models/wheels.js";

export const wheelsSeed = async () => {
    try {
        const wheels = [
            {
                name: "Toyo Proxes",
                size: 16,
                brand: "Toyo Tires",
                price: 200,
                isActive: true
            }
        ];

        for (const wheel of wheels) {
            const existingWheels = await Wheels.findOne({ 
                name: wheel.name,
                size: wheel.size,
                price: wheel.price,
                brand: wheel.brand
            });
            if (!existingWheels) {
                await Wheels.create(wheel)
                console.log("Wheels seeded successfully.");
            }
        }

    } catch (err: any) {
        console.error("Error in 'wheelsSeed' function.", err);
    }
}