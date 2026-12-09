import Color from "../models/color.js";

export const colorSeed = async () => {
    try {
      const colors = [
        {
          name: "Machine Lite Grey",
          price: 30,
          isActive: true
        },
        {
          name: "Metalic Black",
          price: 50,
          isActive: true
        }
      ];

      for (const color of colors) {
        const existingColor = await Color.findOne({ name: color.name, price: color.price });
        if (!existingColor) {
            await Color.create(color);
            console.log("Colors seeded successfully.");
        }
      }

    } catch (err: any) {
        console.error("Error in color seed.", err);
    }
}