import { Schema, model, Types, Document } from "mongoose";


export type OrderStatus =
    | "Pending"
    | "Confirmed"
    | "Processing"
    | "ReadyForPickup"
    | "Completed"
    | "Cancelled"
    | "Rejected";

interface IOrderItems {
    car: Types.ObjectId;
    carModel: string;
    image: string;
    price: number;
    quantity: number;
}

interface ICustomerSnapshot {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
}

interface IDealershipSnapshot {
    name: string;
    city: string;
    address: string;
    phone: string;
    email: string;
}

interface IStatusHistory {
    status: OrderStatus;
    note?: string;
    changedBy?: Types.ObjectId;
    changedAt: Date;
}

export interface IOrder extends Document {
    orderNumber: string;
    user: Types.ObjectId;
    dealership: Types.ObjectId;
    customer: ICustomerSnapshot;
    dealershipSnapshot: IDealershipSnapshot;
    items: IOrderItems[];
    totalPrice: number;
    pickupDate: Date;
    customerNote?: string;
    termsAccepted: boolean;
    termsAcceptedAt: Date;
    termsVersion: string;
    status: OrderStatus;
    statusHistory: IStatusHistory[];
    adminNote?: string;
    rejectionReason?: string; 
    cancellationReason?: string;
    confirmedPickupDate?: Date;
}

const orderItemsSchema = new Schema<IOrderItems>({
    car: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: "Car"
    },
    carModel: {
        type: String,
        required: true,
        trim: true
    },
    image: {
        type: String,
        required: true
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    quantity: {
        type: Number,
        required: true,
        min: 1
    }
});

const customerSnapshotSchema = new Schema<ICustomerSnapshot>({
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
        lowercase: true,
        match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    },
    phone: {
        type: String,
        required: true,
        minlength: 7,
        maxlength: 25,
        trim: true
    }
}, { _id: false });

const dealershipSnapshotSchema = new Schema<IDealershipSnapshot>({
    name: {
        type: String,
        required: true,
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
        minlength: 3,
        maxlength: 60
    },
    phone: {
        type: String,
        required: true,
        minlength: 7,
        maxlength: 25
    },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        match: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
    }
}, { _id: false });

const statusHistorySchema = new Schema<IStatusHistory>({
    status: {
        type: String,
        enum: [
            "Pending",
            "Confirmed",
            "Processing",
            "ReadyForPickup",
            "Completed",
            "Cancelled",
            "Rejected"
        ], 
        required: true
    },
    note: {
        type: String,
        trim: true,
        maxLength: 550
    },
    changedBy: {
        type: Schema.Types.ObjectId,
        ref: "User"
    },
    changedAt: {
        type: Date,
        default: Date.now
    }
});

const orderSchema = new Schema<IOrder>({
    orderNumber: {
        type: String,
        required: true,
        trim: true,
        unique: true
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    dealership: {
        type: Schema.Types.ObjectId,
        ref: "Dealership",
        required: true
    },
    customer: {
        type: customerSnapshotSchema,
        required: true
    },
    dealershipSnapshot: {
        type: dealershipSnapshotSchema,
        required: true
    },
    items: {
        type: [orderItemsSchema],
        required: true,
        validate: {
            validator: (items: IOrderItems[]) => items.length > 0,
            message: "An order must contain at least one item."
        }
    },
    totalPrice: {
        type: Number,
        min: 1,
        required: true
    },
    pickupDate: {
        type: Date,
        required: true
    },
    customerNote: {
        type: String,
        trim: true,
        maxlength: 550
    },
    termsAccepted: {
        type: Boolean,
        required: true,
        validate: {
            validator: (value: boolean) => value === true,
            message: "You must accept the terms and conditions."
        }
    },
    termsAcceptedAt: {
        type: Date,
        required: true
    },
    termsVersion: {
        type: String,
        required: true
    },
    status: {
        type: String,
        required: true,
        enum: [
            "Pending",
            "Confirmed",
            "Processing",
            "ReadyForPickup",
            "Completed",
            "Cancelled",
            "Rejected"
        ],
        default: "Pending"
    },
    statusHistory: {
        type: [statusHistorySchema],
        default: []
    },
    adminNote: {
        type: String,
        trim: true,
        maxlength: 550
    },
    rejectionReason: {
        type: String,
        trim: true,
        maxlength: 550
    },
    cancellationReason: {
        type: String,
        trim: true,
        maxlength: 550
    },
    confirmedPickupDate: {
        type: Date
    }
}, { timestamps: true });

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });

const Order = model<IOrder>("Order", orderSchema);

export default Order;

