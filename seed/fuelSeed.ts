import Fuel from "../models/fuel.js";

export const fuelSeed = async () => {
    try {
        const fuels = [
            { name: "Petrol", isActive: true },
        ];

        for (const fuel of fuels) {
            const existingFuel = await Fuel.find({ name: fuel.name });
            if (!existingFuel) {
               await Fuel.create(fuel)
               console.log("Fuel seeded successfully."); 
            }
        }

    } catch (err: any) {
        console.error("Error in fuel seed file.", err);
    }
}