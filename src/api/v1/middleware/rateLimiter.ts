import rateLimit, { RateLimitRequestHandler } from "express-rate-limit";
import { Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import { errorResponse } from "../models/responseModel";

/**
 * Creates an Express rate limiter middleware with a consistent 429 JSON error.
 * @param windowMs - Time window in milliseconds
 * @param max - Maximum requests allowed per IP in the window
 * @returns Configured rate limiter middleware
 */
export const createRateLimiter = (
    windowMs: number,
    max: number
): RateLimitRequestHandler => {
    return rateLimit({
        windowMs,
        max,
        standardHeaders: true,
        legacyHeaders: false,
        handler: (_req: Request, res: Response): void => {
            res.status(HTTP_STATUS.TOO_MANY_REQUESTS).json(
                errorResponse(
                    "Too many requests, please try again later",
                    "RATE_LIMIT_EXCEEDED"
                )
            );
        },
    });
};

export const apiLimiter: RateLimitRequestHandler = createRateLimiter(
    15 * 60 * 1000,
    100
);
