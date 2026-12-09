import type { Request, Response } from "express";
import Order from "../models/order.js";
import Cart from "../models/cart.js";
import Dealership from "../models/dealership.js";
import mongoose from "mongoose";
import Car from "../models/car.js";
import { Types } from "mongoose";
import type { ICar } from "../models/car.js";
import { randomBytes } from "crypto";
import type { OrderStatus } from "../models/order.js";
import { createNotification } from "../services/notificationService.js";
import type { NotificationType } from "../models/notification.js";
import { sendNotificationEmail } from "../services/emailService.js";
import { createOrderEmailTemplate } from "../templates/orderEmailTemplate.js";
import { createOrderStatusEmailTemplate } from "../templates/orderEmailTemplate.js";

const allowedStatusTransitions: Record<OrderStatus, OrderStatus[]> = {
    Pending: ["Confirmed", "Rejected"],
    Confirmed: ["Processing"],
    Processing: ["ReadyForPickup"],
    ReadyForPickup: ["Completed"],
    Completed: [],
    Cancelled: [],
    Rejected: []
};

const orderStatuses: OrderStatus[] = [
    "Pending",
    "Confirmed",
    "Processing",
    "ReadyForPickup",
    "Completed",
    "Cancelled",
    "Rejected"
];


const escapeRegex = (value: string) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

class OrderUpdateError extends Error {
   statusCode: number;

   constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
   };
}

const notificationTypeByStatus: Record<OrderStatus, NotificationType> = {
    Pending: "Order Created",
    Confirmed: "Order Confirmed",
    Rejected: "Order Rejected",
    Processing: "Order Processing",
    ReadyForPickup: "Order ReadyForPickup",
    Completed: "Order Completed",
    Cancelled: "Order Cancelled"
};

export const createOrder = async (req: Request, res: Response) => {
    const session = await mongoose.startSession();
    try {
        let createdOrder: any;

        await session.withTransaction(async () => {
        const { userId } = (req as any).userId;
        const { customer, dealership, termsAccepted, pickupDate, customerNote } = req.body;

        if (!customer || typeof customer !== "object" || Array.isArray(customer)) {
            throw new OrderUpdateError(400, "Customer information is required.");
        }
        if (!Types.ObjectId.isValid(dealership)) {
            throw new OrderUpdateError(400, "Invalid dealership ID.");
        }

        if (termsAccepted !== true) {
            throw new OrderUpdateError(400, "You must accept the terms and conditions.");
        }

        const requestedPickupDate = new Date(pickupDate);

        if (!pickupDate || Number.isNaN(requestedPickupDate.getTime()) || requestedPickupDate <= new Date()) {
            throw new OrderUpdateError(400, "Invalid pickup date.");
        }

        const cart = await Cart.findOneAndUpdate(
            { user: userId, "items.0": { $exists: true } }, 
            { $set: { items: [] } },
            { new: false, session }).populate<{
            items: {
                car: ICar | null,
                quantity: number
            }[]
        }>("items.car");
        if (!cart) throw new OrderUpdateError(409, "Your cart is empty or an order has already been created from it." );
        if (cart.items.length === 0) {
             throw new OrderUpdateError(400, "Your cart is empty.");
        }

        const shop = await Dealership.findOne({ _id: dealership, isActive: true }).session(session);
        if (!shop) throw new OrderUpdateError(404, "Dealership not found.");
 
        const orderItems = [];

        for(const item of cart.items) {
            const car = item.car;
            if (!car) throw new OrderUpdateError(404, "One of the cars in your cart no longer exists.");
            if (item.quantity > car.stock) {
                throw new OrderUpdateError(400, `Not enough stock for ${car.carModel}.`);
            }

            orderItems.push({
                car: car._id,
                carModel: car.carModel,
                price: car.price,
                image: car.images[0] || "",
                quantity: item.quantity
            })
        }

        const totalPrice = orderItems.reduce((total, item) => total + item.price * item.quantity, 0);
        const orderNumber = `ORD-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

        const order = new Order({
            orderNumber,
            user: userId,
            dealership: shop._id,
            customer: {
                firstName: customer.firstName,
                lastName: customer.lastName,
                email: customer.email,
                phone: customer.phone
            },
            dealershipSnapshot: {
                name: shop.name,
                city: shop.city,
                address: shop.address,
                phone: shop.phone,
                email: shop.email 
            },
            items: orderItems,
            totalPrice,
            pickupDate: requestedPickupDate,
            customerNote,
            termsAccepted: true,
            termsAcceptedAt: new Date(),
            termsVersion: "v1",
            status: "Pending",
            statusHistory: [{
                status: "Pending",
                note: "Order created.",
                changedBy: userId,
                changedAt: new Date()
            }]  
        });
        
        await order.save({ session });
        createdOrder = order;
       });
       
       try {
        const notification = await createNotification({
            userId: createdOrder.user,
            orderId: createdOrder._id,
            type: "Order Created",
            title: "The order has been created",
            message: `Your order ${createdOrder.orderNumber} has been successfully created.`
        });

        const email = createOrderEmailTemplate({
            orderNumber: createdOrder.orderNumber,

            customer: {
                firstName: createdOrder.customer.firstName,
                lastName: createdOrder.customer.lastName
            },

            items: createdOrder.items.map((item: any) => ({
                carModel: item.carModel,
                price: item.price,
                quantity: item.quantity
            })),

            totalPrice: createdOrder.totalPrice,

            dealership: {
                name: createdOrder.dealershipSnapshot.name,
                city: createdOrder.dealershipSnapshot.city,
                address: createdOrder.dealershipSnapshot.address
            },

            pickupDate: createdOrder.pickupDate,
            customerNote: createdOrder.customerNote
        });

        const emailResult = await sendNotificationEmail({
            notificationId: notification._id,
            to: createdOrder.customer.email,
            subject: email.subject,
            html: email.html
        });

        console.log("ORDER CREATION EMAIL RESULT:", emailResult);

       } catch (notificationError) {
        console.error("Failed to create order notification.", notificationError);
       }

       return res.status(201).json({ message: "Order created successfully.", createdOrder });
    } catch (err: any) {
        if (err instanceof OrderUpdateError) {
            return res.status(err.statusCode).json({ message: err.message });
        }
        console.error("Error in 'createOrder' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    } finally {
        await session.endSession();
    }
}

export const cancelMyOrder = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const { cancellationReason } = req.body;
        const { orderId } = req.params;

        if (typeof orderId !== "string" || !Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({ message: "Invalid order ID." });
        }
       
        const order = await Order.findOne({ _id: orderId, user: userId });
        if (!order) return res.status(404).json({ message: "Order not found." });
        if (order.status !== "Pending") {
            return res.status(400).json({ message: "This order can no longer be cancelled." });
        }

        const result = await Order.updateOne(
            {
                _id: orderId,
                user: userId,
                status: "Pending"
            },
            {
                $set: {
                    status: "Cancelled",
                    cancellationReason: cancellationReason.trim()
                },
                $push: {
                   statusHistory: { 
                        status: "Cancelled",
                        note: cancellationReason.trim(),
                        changedBy: userId,
                        changedAt: new Date()
                   } 
                }
            }
        );

        if (result.modifiedCount !== 1) {
            return res.status(409).json({ message: "Order has already been changed or can no longer be cancelled."});
        }

        const cancelledOrder = await Order.findById(orderId);
        if (!cancelledOrder) {
            return res.status(404).json({ message: "Order not found." });
        }
        try {
           const notification = await createNotification({
        userId: cancelledOrder.user,
        orderId: cancelledOrder._id,
        type: "Order Cancelled",
        title: "The order has been cancelled.",
        message: `Your order ${cancelledOrder.orderNumber} has been cancelled.`
    });

            const email = createOrderStatusEmailTemplate({
                orderNumber: cancelledOrder.orderNumber,

                customer: {
                    firstName: cancelledOrder.customer.firstName,
                    lastName: cancelledOrder.customer.lastName
                },

                items: cancelledOrder.items.map((item) => ({
                    carModel: item.carModel,
                    price: item.price,
                    quantity: item.quantity
                })),

                totalPrice: cancelledOrder.totalPrice,

                dealership: {
                    name: cancelledOrder.dealershipSnapshot.name,
                    city: cancelledOrder.dealershipSnapshot.city,
                    address: cancelledOrder.dealershipSnapshot.address
                },

                pickupDate: cancelledOrder.pickupDate,
                status: "Cancelled",
                cancellationReason: cancelledOrder.cancellationReason ?? ""
            });

            await sendNotificationEmail({
                notificationId: notification._id,
                to: cancelledOrder.customer.email,
                subject: email.subject,
                html: email.html
            });

       } catch (notificationError) {
          console.error("Failed to create order notification.", notificationError);
       }

        return res.status(200).json({ message: "Order cancelled successfully.", cancelledOrder });

    } catch (err: any) {
        console.error("Error in 'cancelMyOrder' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const updateOrderStatus = async (req: Request<{ orderId: string }>, res: Response) => {
    const session = await mongoose.startSession();
    try {
        const { userId } = (req as any).userId;
        const { status, note, rejectionReason } = req.body;
        const { orderId } = req.params;

        if ( typeof status !== "string" || !orderStatuses.includes(status as OrderStatus)) {
            throw new OrderUpdateError(400, "Invalid order status.");
        }

        const newStatus = status as OrderStatus;

        let finalRejectionReason: string | undefined;
        if (newStatus === "Rejected") {
            if (typeof rejectionReason !== "string" || !rejectionReason.trim()) {
                return res.status(400).json({ message: "Rejection reason is required." });
            }
            if (rejectionReason.trim().length > 550) {
                return res.status(400).json({ message: "Rejection reason cannot exceed 550 characters." });
            }
            finalRejectionReason = rejectionReason.trim();
        }

      
        let historyNote: string | undefined;
        const transactionResult = await session.withTransaction(async () => {
            const order = await Order.findById(orderId).session(session);
            if (!order) throw new OrderUpdateError(404, "Order not found.");
          
            const allowedNextStatuses = allowedStatusTransitions[order.status];
            if (!allowedNextStatuses.includes(newStatus)) {
                 throw new OrderUpdateError( 400,`Cannot change order status from ${order.status} to ${newStatus}.`);
            }

            if (typeof note === "string" && note.trim()) {
                historyNote = note.trim();
            } else if (newStatus === "Rejected") {
                historyNote = finalRejectionReason;
            }

             const historyEntry = {
                   status: newStatus, 
                   ...(historyNote !== undefined && {
                    note: historyNote
                }),
                changedBy: userId,
                changedAt: new Date()
            };

            const statusUpdate = await Order.updateOne(
                {
                    _id: orderId,
                    status: order.status
                },
                {
                    $set: {
                        status: newStatus, ...(finalRejectionReason !== undefined && {
                            rejectionReason: finalRejectionReason
                        })
                    },
                    $push: {
                        statusHistory: historyEntry
                    }
                },
                { session }
            )
            if (statusUpdate.modifiedCount !== 1) {
                throw new OrderUpdateError(409,"Order status has already been changed. Please refresh and try again.");
            }

            if (order.status === "Pending" && newStatus === "Confirmed") {
                for (const item of order.items) {
                    const result = await Car.updateOne(
                        {
                            _id: item.car,
                            stock: { $gte: item.quantity }
                        },
                        {
                            $inc: { stock: -item.quantity } 
                        },
                        { session }
                    )
                    if (result.modifiedCount !== 1) {
                        throw new OrderUpdateError(400, `Not enough stock for ${item.carModel}.`)
                    }
                }
            }
            const savedOrder = await Order.findById(orderId).session(session);

            if (!savedOrder) {
                throw new OrderUpdateError(404, "Order not found.");
            }

            return {
                updatedOrder: savedOrder,
                previousStatus: order.status
            };
        });
        if (!transactionResult) {
            throw new OrderUpdateError(500, "Order update failed.");
        }
        const { updatedOrder, previousStatus } = transactionResult;
        try {
            const notification = await createNotification({
                userId: updatedOrder.user,
                orderId: updatedOrder._id,
                type: notificationTypeByStatus[updatedOrder.status],
                title: "The status of the order has changed",
                message: `The status of your order has changed from ${previousStatus} to ${updatedOrder.status}.`,
                ...(historyNote && { adminMessage: historyNote })
            });

            const email = createOrderStatusEmailTemplate({
                orderNumber: updatedOrder.orderNumber,

                customer: {
                    firstName: updatedOrder.customer.firstName,
                    lastName: updatedOrder.customer.lastName
                },

                items: updatedOrder.items.map((item) => ({
                    carModel: item.carModel,
                    price: item.price,
                    quantity: item.quantity
                })),

                totalPrice: updatedOrder.totalPrice,

                dealership: {
                    name: updatedOrder.dealershipSnapshot.name,
                    city: updatedOrder.dealershipSnapshot.city,
                    address: updatedOrder.dealershipSnapshot.address
                },

                pickupDate: updatedOrder.pickupDate,
                status: updatedOrder.status,

                ...(updatedOrder.rejectionReason && {
                    rejectionReason: updatedOrder.rejectionReason
                }),

                ...(updatedOrder.cancellationReason && {
                    cancellationReason: updatedOrder.cancellationReason
                }),

                ...(note && typeof note === "string" && note.trim() && {
                    note: note.trim()
                })
            });

            await sendNotificationEmail({
                notificationId: notification._id,
                to: updatedOrder.customer.email,
                subject: email.subject,
                html: email.html
            });

        } catch (notificationError) {
            console.error("Failed to create order notification.", notificationError);
        }
            
        return res.status(200).json({ message: "Order status updated successfully.", updatedOrder });

    } catch (err: any) {
        if (err instanceof OrderUpdateError) {
            return res.status(err.statusCode).json({ message: err.message });
        }

        console.error("Error in 'updateOrderStatus' function, backend.", err);

        return res.status(500).json({ message: "Server error."});
    } finally {
        await session.endSession();
    }
}

export const getMyOrders = async (req: Request, res: Response) => {
    try {
        const { userId } = (req as any).userId;
        const { status, search, from, to } = req.query;
        
        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const filter: any = { user: userId };
        if (status) {
            filter.status = status
        }
        if (search) {
            const searchRegex = new RegExp(escapeRegex(search as string), "i");
            filter.$or = [
                { orderNumber: searchRegex },
                { "items.carModel": searchRegex }
            ]
        }

        if (from || to) {
            filter.createdAt = {};

            if (from) {
                filter.createdAt.$gte = new Date(from as string);
            }

            if (to) {
                const endDate = new Date(to as string);
                if (/^\d{4}-\d{2}-\d{2}$/.test(to as string)) {
                    endDate.setUTCHours(23, 59, 59, 999);
                }

                filter.createdAt.$lte = endDate
            }
        }

        const [orders, totalOrders] = await Promise.all([
            Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Order.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Your orders retrieved successfully.",
            orders,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalOrders / limit),
                totalOrders,
                limit
            }
        });

    } catch (err: any) {
        console.error("Error in 'getMyOrders' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const getAllOrders = async (req: Request, res: Response) => {
    try {
        const { status, search, from, to, dealership } = req.query;

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
        const skip = (page - 1) * limit;

        const filter: any = {};

        if (status) filter.status = status;
        if (dealership) {
            const dealerships = Array.isArray(dealership) ? dealership : [dealership];
            filter.dealership = { $in: dealerships } 
        }
        if (search) {
            const searchRegex = new RegExp(escapeRegex(search as string), "i");
            filter.$or = [
                { orderNumber: searchRegex },
                { "customer.firstName": searchRegex },
                { "customer.lastName": searchRegex },
                { "customer.email": searchRegex },
                { "items.carModel": searchRegex },
                { "dealershipSnapshot.name": searchRegex },
                { "dealershipSnapshot.city": searchRegex },
                { "dealershipSnapshot.address": searchRegex }
            ]; 
        }

        if (from || to) {
            filter.createdAt = {};

            if (from) filter.createdAt.$gte = new Date(from as string);

            if (to) {
                const endDate = new Date(to as string);
                if (/^\d{4}-\d{2}-\d{2}$/.test(to as string)) {
                    endDate.setUTCHours(23, 59, 59, 999);
                }
                filter.createdAt.$lte = endDate;
            }
        }

        const [orders, totalOrders] = await Promise.all([
            Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Order.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Orders retrieved successfully.",
            orders,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalOrders / limit),
                totalOrders,
                limit
            }
        });

    } catch (err: any) {
        console.error("Error in 'getAllOrders' function, backend", err);
        return res.status(500).json({ message: "Server error." });
    }
}

export const getOrderDetails = async (req: Request, res: Response) => {
   try {
    const { userId } = (req as any).userId;
    const { orderId } = req.params;

    if (typeof orderId !== "string" || !Types.ObjectId.isValid(orderId)) {
        return res.status(400).json({ message: "Invalid order ID." });
    }

    const order = await Order.findOne({ _id: orderId, user: userId });
    if (!order) return res.status(404).json({ message: "Order not found" });

    return res.status(200).json({ message: "Order details retrieved successfully.", order });

   } catch (err: any) {
    console.error("Error in 'getOrderDetails' function, backend.", err);
    return res.status(500).json({ message: "Server error." });
   }
}

export const getAdminOrderDetails = async (req: Request, res: Response) => {
    try {
        const { orderId } = req.params;

        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ message: "Order not found." });

        return res.status(200).json({ order });

    } catch (err: any) {
        console.error("Error in 'getAdminOrderDetails' function, backend.", err);
        return res.status(500).json({ message: "Server error." });
    }
}
