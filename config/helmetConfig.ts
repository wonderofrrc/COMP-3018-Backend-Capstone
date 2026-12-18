import helmet from "helmet";
import { RequestHandler } from "express";

/**
 * Returns custom Helmet security middleware for the JSON API.
 * @returns Express middleware handler
 */
export const getHelmetConfig = (): RequestHandler => {
    return helmet({
        contentSecurityPolicy: false,
        hidePoweredBy: true,
        noSniff: true,
        ieNoOpen: true,
        hsts: {
            maxAge: 31536000,
            includeSubDomains: true,
            preload: true,
        },
        frameguard: {
            action: "deny",
        },
        referrerPolicy: {
            policy: "no-referrer",
        },
    });
};
