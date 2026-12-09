import Interior from "../models/interior.js";
import Color from "../models/color.js";

export const interiorSeed = async () => {
    try {
        const Black = await Color.findOne({
            name: "Black", isActive: true
        });
        if (!Black) {
            throw new Error("Required color for interior seed were not found.");
        }
        const interiors = [
            {
                name: "Mazda base interior",
                colors: [Black?._id],
                material: "Eco-leather",
                price: 550,
                isActive: true
            }
        ];

        for (const interior of interiors) {
            const existingInterior = await Interior.findOne({
                name: interior.name,
                color: interior.colors,
                material: interior.material
            });
            if (!existingInterior) {
                await Interior.create(interior);
                console.log("Interior seeded successfully.");
            }
        }

    } catch (err: any) {
        console.error("Error in 'interiorSeed' function/seed file, backend.", err);
    }
}