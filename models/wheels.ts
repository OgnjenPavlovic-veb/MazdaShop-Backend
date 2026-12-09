import { model, Schema, Document } from "mongoose";
import { required } from "zod/mini";

interface IWheels extends Document {
    name: string;
    size: number;
    brand: string;
    price: number;
    isActive: boolean;
}

const wheelsSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    size: {
        type: Number,
        required: true,
        min: 15
    },
    brand: {
        type: String,
        required: true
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

const Wheels = model<IWheels>("Wheels", wheelsSchema);

export default Wheels;