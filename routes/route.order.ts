import { Router } from "express";
import auth from "../middleware/auth.js";
import admin from "../middleware/admin.js";
import { createOrder, cancelMyOrder, updateOrderStatus,
     getAllOrders, getMyOrders, getOrderDetails, getAdminOrderDetails } from "../controllers/order.controller.js";
import { validate } from "../middleware/validator.js";
import { cancelMyOrderValidator, updateOrderStatusValidator, 
    getAllOrdersValidator, getMyOrdersValidator } from "../middleware/orderValidator.js";

const router = Router();

router.post("/createOrder", auth, createOrder);

router.put("/cancelMyOrder/:orderId", auth, cancelMyOrderValidator, validate, cancelMyOrder);

router.put("/updateOrderStatus/:orderId", auth, admin, updateOrderStatusValidator, validate, updateOrderStatus);

router.get("/getAllOrders", auth, admin, getAllOrdersValidator, validate, getAllOrders);

router.get("/getMyOrders", auth, getMyOrdersValidator, validate, getMyOrders);

router.get("/getOrderDetails/:orderId", auth, getOrderDetails);

router.get("/getAdminOrderDetails/:orderId", auth, admin, getAdminOrderDetails);

export default router;