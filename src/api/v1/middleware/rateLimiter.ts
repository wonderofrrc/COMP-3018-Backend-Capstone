import { rateLimit, RateLimitRequestHandler } from "express-rate-limit";
import { Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import { errorResponse } from "../models/responseModel";

/**
 * Parses a positive integer from an environment variable or returns the fallback.
 * @param value - Raw environment variable string
 * @param fallback - Default value when missing or invalid
 * @returns Positive integer configuration value
 */
export const parseRateLimitValue = (
    value: string | undefined,
    fallback: number
): number => {
    const parsed: number = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        return fallback;
    }
    return Math.floor(parsed);
};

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

const defaultWindowMs: number = parseRateLimitValue(
    process.env.RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000
);

const defaultApiMax: number = parseRateLimitValue(
    process.env.RATE_LIMIT_MAX,
    100
);

const defaultWriteMax: number = parseRateLimitValue(
    process.env.WRITE_RATE_LIMIT_MAX,
    20
);

export const apiLimiter: RateLimitRequestHandler = createRateLimiter(
    defaultWindowMs,
    defaultApiMax
);

export const writeLimiter: RateLimitRequestHandler = createRateLimiter(
    defaultWindowMs,
    defaultWriteMax
);
