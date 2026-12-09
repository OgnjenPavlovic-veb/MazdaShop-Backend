import Equipment from "../models/equipment.js";

export const equipmentSeed = async () => {
    try {
        const equipments = [
            {
                name: "LED Headlights & Taillights",
                description: "Full LED front and rear lighting system providing superior visibility, lower energy consumption, and automatic dusk sensing.",
                price: 800,
                isActive: true
            },
            {
                name: "16-inch Alloy Wheels",
                description: "Lightweight 16-inch aluminum alloy wheels designed for optimal aerodynamics, smooth ride comfort, and stylish aesthetic.",
                price: 600,
                isActive: true
            },
            {
                name: "Body-colored Side Mirrors",
                description: "Electrically adjustable and heated side mirrors painted in matching body color with integrated LED turn signals.",
                price: 250,
                isActive: true
            },
            {
                name: "Cloth Upholstery",
                description: "Durable and breathable premium fabric seat upholstery designed for maximum comfort and long-lasting wear.",
                price: 400,
                isActive: true
            },
            {
                name: "Manual Air Conditioning",
                description: "Efficient climate control system allowing precise manual adjustment of cabin temperature and airflow direction.",
                price: 500,
                isActive: true
            },
            {
                name: "Electric Windows",
                description: "Front and rear power-operated windows with one-touch auto up/down functionality and driver-side lock switch.",
                price: 300,
                isActive: true
            }
        ];

        for(const equipment of equipments) {
            const existingEquipment = await Equipment.findOne({
                name: equipment.name,
                description: equipment.description,
                price: equipment.price,
            });
            if (!existingEquipment) {
                await Equipment.create(equipment);
                console.log("Equipment seeded successfully.");
            }
        }

    } catch (err: any) {
        console.error("Error in 'equipmentSeed' function, backend.", err);
    }
}