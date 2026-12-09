import { model, Schema, Document } from "mongoose";

interface ICategory extends Document {
    name: string;
    isActive: boolean;
}

const categorySchema = new Schema<ICategory>({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 30,
        minlength: 3
    }, 
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
}, { timestamps: true });

const Category = model<ICategory>("Category", categorySchema);

export default Category;

