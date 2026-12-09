import { Router } from "express";
import auth from "../middleware/auth.js";
import { getMyNotifications, markAllNotificationsAsRead, markNotificationAsRead } from "../controllers/notification.Controller.js";

const router = Router();

router.get("/getMyNotifications", auth, getMyNotifications);

router.patch("/markNotificationAsRead/:notificationId", auth, markNotificationAsRead);

router.patch("/markAllNotificationsAsRead", auth, markAllNotificationsAsRead);

export default router;