import {rateLimit } from "express-rate-limit";

export const registerLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: {
        message: "Too many sign-up attempts. Please try again later."
    }
});

export const loginLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 5,
    message: {
        message: "Too many sign-in attempts. Please try again later."
    }
});