import { Schema, model, Types } from "mongoose";

export type NotificationType =
    | "Order Created"
    | "Order Confirmed"
    | "Order Rejected"
    | "Order Processing"
    | "Order ReadyForPickup"
    | "Order Completed"
    | "Order Cancelled";

export interface INotification {
    user: Types.ObjectId,
    order: Types.ObjectId,
    title: string;
    message: string;
    adminMessage?: string;
    type: NotificationType;
    isRead: boolean;
    readAt?: Date;
    email: {
        sent: boolean;
        sentAt?: Date,
        error?: string;
    }
}

const notificationSchema = new Schema<INotification>({
    user: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    order: {
        type: Schema.Types.ObjectId,
        ref: "Order",
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    adminMessage: {
        type: String,
        trim: true
    },
    type: {
            type: String,
            enum: [
                "Order Created",
                "Order Confirmed",
                "Order Rejected",
                "Order Processing",
                "Order ReadyForPickup",
                "Order Completed",
                "Order Cancelled"
            ],
            required: true
    },
    isRead: {
        type: Boolean,
        default: false
    },
    readAt: {
        type: Date,
        default: null
    },
    email: {
        sent: {
            type: Boolean,
            default: false
        },
        sentAt: {
            type: Date,
            default: null
        },
        error: {
            type: String
        }
    }
}, { timestamps: true });

notificationSchema.index({ user: 1, createdAt: -1 });
notificationSchema.index({ user: 1, isRead: 1 });

const Notification = model<INotification>("Notification", notificationSchema);

export default Notification;