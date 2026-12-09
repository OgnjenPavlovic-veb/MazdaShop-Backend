import { model, Schema, Document, } from "mongoose";

interface IEquipment extends Document {
    name: string;
    description: string;
    price: number;
    isActive: boolean;
}

const equipmentSchema = new Schema<IEquipment>({
    name: {
        type: String,
        required: true,
        unique: true,
        maxlength: 30,
        minlength: 3
    },
    description: {
        type: String,
        required: true,
        maxlength: 250
    },
    price: {
        type: Number,
        required: true,
        min: 1
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
}, { timestamps: true });

const Equipment = model<IEquipment>("Equipment", equipmentSchema);

export default Equipment;