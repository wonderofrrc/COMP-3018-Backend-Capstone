import { Router, Request, Response } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";

const healthRouter: Router = Router();

interface HealthCheckResponse {
    status: string;
    uptime: number;
    timestamp: string;
    version: string;
}

/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [Health]
 *     security: []
 *     responses:
 *       '200':
 *         description: Server is healthy
 *       '429':
 *         description: Rate limit exceeded
 */
healthRouter.get("/health", (_req: Request, res: Response): void => {
    const healthData: HealthCheckResponse = {
        status: "OK",
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        version: "1.0.0",
    };

    res.status(HTTP_STATUS.OK).json(healthData);
});

export default healthRouter;
