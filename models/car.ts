import { model, Schema, Document } from "mongoose";

export interface ICar extends Document {
    carModel: string;
    description: string;
    carPackage: Schema.Types.ObjectId;
    price: number;
    interior: Schema.Types.ObjectId;
    color: Schema.Types.ObjectId;
    wheels: Schema.Types.ObjectId;
    stock: number;
    images: string[];
    category: Schema.Types.ObjectId;
    fuel: Schema.Types.ObjectId;
    driveType: Schema.Types.ObjectId;
    engine: string;
    year: number;
    horsepower: string;
}

const carSchema = new Schema<ICar>({
    carModel: {
        type: String,
        required: true,
        trim: true,
        maxlength: 30
    },
    description: {
        type: String,
        required: true,
        trim: true,
        maxlength: 550
    },
    carPackage: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "CarPackage"
    },
    price: {
        type: Number,
        required: true,
        min: 1
    },
    interior: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Interior"
    },
    color: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Color"
    },
    wheels: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Wheels"
    },
    stock: {
        type: Number,
        required: true,
        min: 1
    },
    images: {
        type: [String],
        required: true
    },
    category: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Category"
    },
    fuel: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Fuel"
    },
    driveType: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "DriveType"
    },
    engine: {
        type: String,
        required: true
    },
    year: {
        type: Number,
        required: true
    },
    horsepower: {
        type: String,
        required: true
    }
}, { timestamps: true });

const Car = model<ICar>("Car", carSchema);

export default Car;