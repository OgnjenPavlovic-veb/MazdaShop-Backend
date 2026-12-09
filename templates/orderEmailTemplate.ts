
import type { OrderStatus } from "../models/order.js";

interface OrderEmailItem {
    carModel: string;
    price: number;
    quantity: number;
}

interface OrderEmailData {
    orderNumber: string;
    customer: {
        firstName: string;
        lastName: string;
    };
    items: OrderEmailItem[];
    totalPrice: number;
    dealership: {
        name: string;
        city: string;
        address: string;
    };
    pickupDate: Date | string;
    customerNote?: string;
}

interface OrderStatusEmailData extends OrderEmailData {
    status: OrderStatus;
    note?: string;
    rejectionReason?: string;
    cancellationReason?: string;
}

const escapeHtml = (value: string): string => {
    const entities: Record<string, string> = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    };

    return value.replace(/[&<>"']/g, (character) => {
        return entities[character] ?? character;
    });
};

const formatPrice = (price: number): string => {
    return new Intl.NumberFormat("en-IE", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(price);
};

const formatDate = (date: Date | string): string => {
    return new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "long",
        year: "numeric"
    });
};

const createEmailLayout = (title: string, content: string): string => {
    return `
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${escapeHtml(title)}</title>
    </head>

    <body style="
        margin: 0;
        padding: 0;
        background-color: #f4f4f4;
        font-family: Arial, Helvetica, sans-serif;
        color: #222222;
    ">

        <table width="100%" cellpadding="0" cellspacing="0"
            style="background-color: #f4f4f4; padding: 30px 10px;">

            <tr>
                <td align="center">

                    <table width="600" cellpadding="0" cellspacing="0"
                        style="
                            max-width: 600px;
                            width: 100%;
                            background-color: #ffffff;
                            border-radius: 8px;
                            overflow: hidden;
                        ">

                        <tr>
                            <td style="
                                background-color: #202020;
                                padding: 25px;
                                text-align: center;
                            ">
                                <h1 style="
                                    color: #ffffff;
                                    margin: 0;
                                    font-size: 28px;
                                    letter-spacing: 2px;
                                ">
                                    MazdaShop
                                </h1>
                            </td>
                        </tr>

                        <tr>
                            <td style="padding: 30px;">
                                ${content}
                            </td>
                        </tr>

                        <tr>
                            <td style="
                                background-color: #f1f1f1;
                                padding: 20px;
                                text-align: center;
                                color: #777777;
                                font-size: 12px;
                            ">
                                <p style="margin: 0;">
                                    Thank you for choosing MazdaShop.
                                </p>
                                <p style="margin: 8px 0 0;">
                                    This is an automated message. Please do not reply to this email.
                                </p>
                            </td>
                        </tr>

                    </table>

                </td>
            </tr>

        </table>

    </body>
    </html>
    `;
};

const createOrderItemsHtml = (items: OrderEmailItem[]): string => {
    return items.map((item) => {
        const carModel = escapeHtml(item.carModel);
        const subtotal = item.price * item.quantity;

        return `
            <tr>
                <td style="padding: 12px 5px; border-bottom: 1px solid #eeeeee;">
                    ${carModel}
                </td>

                <td style="
                    padding: 12px 5px;
                    text-align: center;
                    border-bottom: 1px solid #eeeeee;
                ">
                    ${item.quantity}
                </td>

                <td style="
                    padding: 12px 5px;
                    text-align: right;
                    border-bottom: 1px solid #eeeeee;
                ">
                    ${formatPrice(subtotal)}
                </td>
            </tr>
        `;
    }).join("");
};

export const createOrderEmailTemplate = (order: OrderEmailData) => {
    const itemsHtml = createOrderItemsHtml(order.items);

    const content = `
        <h2 style="margin-top: 0; color: #222222;">
            Your order has been successfully created!
        </h2>

        <p>
            Dear ${escapeHtml(order.customer.firstName)},
        </p>

        <p>
            Thank you for your order. Your request has been successfully received.
            Our team will review it and notify you about the next steps.
        </p>

        <div style="
            background-color: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        ">
            <p style="margin: 5px 0;">
                <strong>Order number:</strong>
                ${escapeHtml(order.orderNumber)}
            </p>

            <p style="margin: 5px 0;">
                <strong>Preferred pickup date:</strong>
                ${formatDate(order.pickupDate)}
            </p>

            <p style="margin: 5px 0;">
                <strong>Status:</strong> Pending
            </p>
        </div>

        <h3>Order details</h3>

        <table width="100%" cellpadding="0" cellspacing="0"
            style="border-collapse: collapse; font-size: 14px;">

            <thead>
                <tr style="background-color: #f5f5f5;">
                    <th align="left" style="padding: 12px 5px;">Product</th>
                    <th align="center" style="padding: 12px 5px;">Quantity</th>
                    <th align="right" style="padding: 12px 5px;">Subtotal</th>
                </tr>
            </thead>

            <tbody>
                ${itemsHtml}
            </tbody>

        </table>

        <h3 style="text-align: right; margin-top: 20px;">
            Total: ${formatPrice(order.totalPrice)}
        </h3>

        <h3>Pickup location</h3>

        <p>
            <strong>${escapeHtml(order.dealership.name)}</strong><br>
            ${escapeHtml(order.dealership.city)}<br>
            ${escapeHtml(order.dealership.address)}
        </p>

        ${
            order.customerNote
                ? `
                    <h3>Your note</h3>
                    <p>${escapeHtml(order.customerNote)}</p>
                `
                : ""
        }

        <p style="margin-top: 30px;">
            We appreciate your trust in MazdaShop!
        </p>
    `;

    return {
        subject: `MazdaShop - Order ${order.orderNumber} successfully created`,
        html: createEmailLayout("Order Created", content)
    };
};

const getStatusMessage = (status: OrderStatus): {
    title: string;
    message: string;
} => {
    const messages: Record<OrderStatus, {
        title: string;
        message: string;
    }> = {
        Pending: {
            title: "Your order is pending",
            message: "Your order is waiting for review by our team."
        },
        Confirmed: {
            title: "Your order has been confirmed!",
            message: "Your order has been confirmed and is moving forward."
        },
        Rejected: {
            title: "Your order has been rejected",
            message: "Unfortunately, we are unable to accept your order."
        },
        Processing: {
            title: "Your order is being processed",
            message: "Your order is currently being processed by our team."
        },
        ReadyForPickup: {
            title: "Your order is ready for pickup!",
            message: "Your order is ready. You can collect it at your selected dealership."
        },
        Completed: {
            title: "Your order has been completed",
            message: "Your order has been successfully completed. Thank you for choosing MazdaShop!"
        },
        Cancelled: {
            title: "Your order has been cancelled",
            message: "Your order has been cancelled."
        }
    };

    return messages[status];
};

export const createOrderStatusEmailTemplate = (order: OrderStatusEmailData) => {
    const statusMessage = getStatusMessage(order.status);

    let additionalMessage = "";

    if (order.status === "Rejected" && order.rejectionReason) {
        additionalMessage = `
            <p>
                <strong>Reason for rejection:</strong><br>
                ${escapeHtml(order.rejectionReason)}
            </p>
        `;
    }

    if (order.status === "Cancelled" && order.cancellationReason) {
        additionalMessage = `
            <p>
                <strong>Cancellation reason:</strong><br>
                ${escapeHtml(order.cancellationReason)}
            </p>
        `;
    }

    if (order.note) {
        additionalMessage += `
            <p>
                <strong>Additional information:</strong><br>
                ${escapeHtml(order.note)}
            </p>
        `;
    }

    const content = `
        <h2 style="margin-top: 0; color: #222222;">
            ${escapeHtml(statusMessage.title)}
        </h2>

        <p>
            Dear ${escapeHtml(order.customer.firstName)},
        </p>

        <p>
            ${escapeHtml(statusMessage.message)}
        </p>

        <div style="
            background-color: #f5f5f5;
            padding: 15px;
            border-radius: 5px;
            margin: 20px 0;
        ">
            <p style="margin: 5px 0;">
                <strong>Order number:</strong>
                ${escapeHtml(order.orderNumber)}
            </p>

            <p style="margin: 5px 0;">
                <strong>Pickup location:</strong>
                ${escapeHtml(order.dealership.name)}
            </p>

            <p style="margin: 5px 0;">
                <strong>City:</strong>
                ${escapeHtml(order.dealership.city)}
            </p>

            <p style="margin: 5px 0;">
                <strong>Preferred pickup date:</strong>
                ${formatDate(order.pickupDate)}
            </p>

            <p style="margin: 5px 0;">
                <strong>Current status:</strong>
                ${escapeHtml(order.status)}
            </p>
        </div>

        ${additionalMessage}

        <p style="margin-top: 30px;">
            Thank you for choosing MazdaShop!
        </p>
    `;

    return {
        subject: `MazdaShop - ${statusMessage.title} (${order.orderNumber})`,
        html: createEmailLayout(statusMessage.title, content)
    };
};
