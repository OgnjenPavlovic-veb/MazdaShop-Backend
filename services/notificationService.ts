import Notification from "../models/notification.js";
import type { Types } from "mongoose";
import type { NotificationType } from "../models/notification.js";

interface CreateNotificationData {
    userId: Types.ObjectId | string;
    orderId: Types.ObjectId | string;
    type: NotificationType;
    title: string;
    message: string;
    adminMessage?: string;
}

export const createNotification = async ({ userId, orderId, type, title, message, adminMessage }: CreateNotificationData) => {
    const notification = new Notification({
        user: userId,
        order: orderId,
        type,
        title,
        message,
        adminMessage
    });
    await notification.save();
    return notification;
}