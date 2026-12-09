import Package from "../models/package.js";
import Equipment from "../models/equipment.js";

export const packageSeed = async () => {
    try {
        const equipment = await Equipment.find({
            name: {
               $in: [
                    "LED Headlights & Taillights",
                    "16-inch Alloy Wheels",
                    "Body-colored Side Mirrors",
                    "Cloth Upholstery",
                    "Manual Air Conditioning",
                    "Electric Windows"
                ]
            },
            isActive: true
        });

        const equipmentIds = equipment.map(equipment => equipment._id);
        
        const totalEquipmentPrice = equipment.reduce(
            (total, item) => total + item.price, 0
        );
        const packagePrice = Math.round(totalEquipmentPrice * 0.90)

        if (!equipment) {
            throw new Error("Required equipment for package seed were not found.");
        }

        const packages = [
            {
                name: "Basic package",
                description: `The base package includes the following equipment:`,
                equipment: equipmentIds,
                price: packagePrice,
                isActive: true
            }
        ];

        for (const packageData of packages) {
            const existingPackage = await Package.findOne({
                name: packageData.name
            });

            if (!existingPackage) {
              await Package.create(packageData);
              console.log(`Package "${packageData.name}" seeded successfully.`);
            }
        }


    } catch (err: any) {
        console.error("Error in 'packageSeed' function, backend.", err);
    }
}