
import nodemailer from "nodemailer";
import Notification from "../models/notification.js";
import type { Types } from "mongoose";

interface SendNotificationEmailData {
    notificationId: Types.ObjectId | string;
    to: string;
    subject: string;
    html: string;
}

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

const getTransporter = () => {
    if (transporter) {
        return transporter;
    }

    const host = process.env.SMTP_HOST;
    const port = Number(process.env.SMTP_PORT);
    const user = process.env.SMTP_USER;
    const pass = process.env.SMTP_PASS;

    if (!host || !port || !user || !pass) {
        throw new Error("SMTP configuration is incomplete.");
    }

    const fromEmail = (value?: string) => {
        if (!value) return "";
        const match = value.match(/<(.+)>/);
        return match ? match[1] : value;
    }

    console.log("SMTP DEBUG:", {
    host,
    port,
    userLength: user?.length,
    passLength: pass?.length,
    passHasWhitespace: /\s/.test(pass ?? ""),
    userMatchesFrom: user === fromEmail(process.env.SMTP_FROM)
     });

    transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: {
            user,
            pass
        }
    });

    return transporter;
};

export const sendNotificationEmail = async ({ notificationId, to, subject, html }: SendNotificationEmailData) => {
    const from = process.env.SMTP_FROM;
    try {
        if (!from) {
            throw new Error("SMTP_FROM is not configured.");
        }
        const emailTransporter = getTransporter();
        await emailTransporter.verify();
        console.log("Gmail SMTP connection verified.");

        const info = await emailTransporter.sendMail({ from, to, subject, html });
        console.log("EMAIL SEND RESULT:", {
            messageId: info.messageId,
            accepted: info.accepted,
            rejected: info.rejected,
            response: info.response
        });

    } catch (emailError) {
        const errorMessage = emailError instanceof Error ? emailError.message : "Unknown email error.";
        console.error("Failed to send email.", emailError);
        try {
            await Notification.updateOne(
                { _id: notificationId },
                {
                    $set: {
                        "email.sent": false,
                        "email.error": errorMessage
                    },
                    $unset: {
                        "email.sentAt": 1
                    }
                }
            );
        } catch (trackingError) {
            console.error("Failed to update email tracking.", trackingError);
        }

        return { sent: false };
    }

    try {
        await Notification.updateOne(
            { _id: notificationId },
            {
                $set: {
                    "email.sent": true,
                    "email.sentAt": new Date()
                },
                $unset: {
                    "email.error": 1
                }
            }
        );
    } catch (trackingError) {
        console.error(
            "Email was sent, but tracking could not be updated.",
            trackingError
        );
    }

    return { sent: true };
};
