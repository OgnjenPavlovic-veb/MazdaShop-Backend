import type { Request, Response } from "express";
import Notification from "../models/notification.js";

export const getMyNotifications = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const notifications = await Notification.find({ user: userId }).sort({ createdAt: -1 })
        .populate("order", "orderNumber status email phone rejectionReason dealershipSnapshot");
    
        return res.status(200).json({ notifications });

    } catch (err: any) {
        console.error("Error in 'getMyNotifications' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const markNotificationAsRead = async (req: Request, res: Response) => {
    try {
       const { userId } = (req as any).userId;
       const { notificationId } = req.params;
        
       const notification = await Notification.findOneAndUpdate(
            {
                _id: notificationId,
                user: userId
            },
            {
                $set: { isRead: true, readAt: new Date()}
            },
            {
                returnDocument: "after"
            }
        ).populate("order", "orderNumber status email phone rejectionReason dealershipSnapshot");
        if (!notification) return res.status(404).json({ message: "Notification not found." });

        return res.status(200).json({ message: "Notification marked as read successfully.", notification });
    } catch (err: any) {
        console.error("Error in 'markNotificationAsRead' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const markAllNotificationsAsRead = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const result = await Notification.updateMany(
            {
                user: userId,
                isRead: false
            },
            {
                $set: { isRead: true, readAt: new Date() }
            }
        );

        return res.status(200).json({ message: "Notification marked as read successfully.", modifiedCount: result.modifiedCount });

    } catch (err: any) {
        console.error("Error in 'markAllNotificationsAsRead' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}