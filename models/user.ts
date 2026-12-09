import { model, Schema, Document } from "mongoose";

interface User extends Document {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role: "user" | "admin";
    orders?: [];
}


const userSchema = new Schema<User>({
    firstName: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    lastName: {
        type: String,
        required: true,
        trim: true,
        minlength: 3,
        maxlength: 30
    },
    email: {
        type: String,
        required: true,
        trim: true,
        unique: true,
        lowercase: true,
        match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    },
    password: {
        type: String,
        required: true,
        minlength: 8
    },
    role: {
        type: String,
        default: "user",
        required: true
    },
    orders: {
        type: []
    }
}, { timestamps: true });

const User =  model<User>("User", userSchema);

export default User;