import { model, Schema, Document } from "mongoose";

interface IInterior extends Document {
    name: string;
    colors: Schema.Types.ObjectId[];
    material: string;
    price: number;
    isActive: boolean;
}

const interiorSchema = new Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30,
        minlength: 3
    },
    colors: [{
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Color"
    }],
    price: {
            type: Number,
            min: 1,
            required: true
        },
    material: {
        type: String,
        required: true
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
}, { timestamps: true });

const Interior = model<IInterior>("Interior", interiorSchema);

export default Interior;