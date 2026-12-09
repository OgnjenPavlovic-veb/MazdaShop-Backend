import { model, Schema, Document } from "mongoose";

interface IPackage extends Document {
    name: string;
    description: string;
    equipment: Schema.Types.ObjectId[];
    price: number;
    isActive: boolean;
}

const packageSchema = new Schema<IPackage>({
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
    equipment: [{
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Equipment"
    }],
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

const Package = model<IPackage>("CarPackage", packageSchema);

export default Package;