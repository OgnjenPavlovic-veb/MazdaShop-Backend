import { model, Schema, Document } from "mongoose";

interface IColor extends Document {
    name: string;
    price: number;
    isActive: boolean;
}

const colorSchema = new Schema<IColor>({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        maxlength: 30,
        minlength: 3
    },
    price: {
        type: Number,
        min: 1,
        required: true
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
}, { timestamps: true });

const Color = model<IColor>("Color", colorSchema);

export default Color;