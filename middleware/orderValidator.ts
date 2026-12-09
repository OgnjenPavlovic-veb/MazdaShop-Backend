import { body, param, query } from "express-validator";

export const updateOrderStatusValidator = [
    param("orderId")
        .isMongoId()
        .withMessage("Invalid order ID."),

    body("status")
        .isIn([
            "Pending",
            "Confirmed",
            "Processing",
            "ReadyForPickup",
            "Completed",
            "Cancelled",
            "Rejected"
        ])
        .withMessage("Invalid order status."),

    body("note")
        .optional()
        .isString()
        .withMessage("Status note must be a string.")
        .bail()
        .trim()
        .isLength({ max: 550 })
        .withMessage("Status note cannot exceed 550 characters."),

    body("rejectionReason")
        .if(body("status").equals("Rejected"))
        .isString()
        .withMessage("Rejection reason must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Rejection reason is required.")
        .bail()
        .isLength({ max: 550 })
        .withMessage("Rejection reason cannot exceed 550 characters.")
];

export const cancelMyOrderValidator = [
    param("orderId")
        .isMongoId()
        .withMessage("Invalid order ID."),

    body("cancellationReason")
        .isString()
        .withMessage("Cancellation reason must be a string.")
        .bail()
        .trim()
        .notEmpty()
        .withMessage("Cancellation reason is required.")
        .bail()
        .isLength({ max: 550 })
        .withMessage("Cancellation reason cannot exceed 550 characters.")
];

export const getMyOrdersValidator = [
    query("status")
        .optional()
        .isIn([
            "Pending",
            "Confirmed",
            "Processing",
            "ReadyForPickup",
            "Completed",
            "Cancelled",
            "Rejected"
        ])
        .withMessage("Invalid order status."),

    query("search")
        .optional()
        .isString()
        .withMessage("Search must be a string."),

    query("from")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date."),

    query("to")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date."),

    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Page must be a positive integer."),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage("Limit must be between 1 and 50.")
];

export const getAllOrdersValidator = [
    query("status")
        .optional()
        .isIn([
            "Pending",
            "Confirmed",
            "Processing",
            "ReadyForPickup",
            "Completed",
            "Cancelled",
            "Rejected"
        ])
        .withMessage("Invalid order status."),

    query("search")
        .optional()
        .isString()
        .withMessage("Search must be a string."),

    query("from")
        .optional()
        .isISO8601()
        .withMessage("Invalid start date."),

    query("to")
        .optional()
        .isISO8601()
        .withMessage("Invalid end date."),

    query("page")
        .optional()
        .isInt({ min: 1 })
        .withMessage("Page must be a positive integer."),

    query("limit")
        .optional()
        .isInt({ min: 1, max: 50 })
        .withMessage("Limit must be between 1 and 50.")
];