import Category from "../models/category.js";

export const categorySeedOther = async () => {
    try {
        const categories = [
            {
              name: "Other",
              isActive: true
            }
        ];
       
       for (const category of categories) { 
        const existingOther = await Category.findOne({ name: category.name });
        if (!existingOther) {
            await Category.create(category);
            console.log("Other category is created.");
        }
      }


    } catch (err: any) {
        console.log("Error in seed file");
    }
}