import { CorsOptions } from "cors";

/**
 * Builds CORS options using allowed origins from environment variables.
 * @returns CorsOptions object
 */
export const getCorsOptions = (): CorsOptions => {
    const allowedOrigins: string[] =
        process.env.ALLOWED_ORIGINS?.split(",") || [];

    return {
        origin: allowedOrigins,
        credentials: false,
        methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
        allowedHeaders: ["Content-Type", "Authorization"],
        maxAge: 86400,
    };
};
