import { model, Schema, Document } from "mongoose";

interface ICart extends Document {
    user: Schema.Types.ObjectId;
    items: {
        car: Schema.Types.ObjectId,
        quantity: number;
    }[];
}

const cartSchema = new Schema<ICart>({
    user: {
        type: Schema.Types.ObjectId,
        unique: true,
        required: true,
        ref: "User"
    },
    items: [{
        car: {
            type: Schema.Types.ObjectId,
            ref: "Car",
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1,
            default: 1 
        }
    }]
}, { timestamps: true });

const Cart = model<ICart>("Cart", cartSchema);

export default Cart;