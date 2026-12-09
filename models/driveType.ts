import { model, Schema, Document } from "mongoose";

interface IDriveType extends Document {
    name: string;
    isActive: boolean;
}

const driveTypeSchema = new Schema<IDriveType>({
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

const DriveType = model<IDriveType>("DriveType", driveTypeSchema);

export default DriveType;