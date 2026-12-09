import { model, Schema, Document } from "mongoose";

interface IDealership extends Document {
    name: string;
    city: string;
    address: string;
    phone: string;
    email: string;
    workingHours: string;
    isActive: boolean; 
}

const dealershipSchema = new Schema<IDealership>({
    name: {
        type: String,
        required: true,
        unique: true,
        minlength: 3,
        maxlength: 60
    },
    city: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 60
    },
    address: {
        type: String,
        required: true,
        unique: true,
        minlength: 3,
        maxlength: 60
    },
    phone: {
        type: String,
        required: true,
        unique: true,
        minlength: 7,
        maxlength: 25
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true,
        match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    },
    workingHours: {
        type: String,
        required: true,
        minlength: 3,
        maxlength: 15
    },
    isActive: {
        type: Boolean,
        required: true,
        default: true
    }
}, { timestamps: true });

const Dealership = model<IDealership>("Dealership", dealershipSchema);

export default Dealership;
