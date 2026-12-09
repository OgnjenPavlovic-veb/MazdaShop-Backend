import { model, Schema, Document } from "mongoose";

interface IFuel extends Document {
    name: string;
    isActive: boolean;
}

const fuelSchema = new Schema<IFuel>({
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

const Fuel = model<IFuel>("Fuel", fuelSchema);

export default Fuel;