import express, { Express, Request, Response } from "express";
import request, { Response as SupertestResponse } from "supertest";
import {
    createRateLimiter,
    parseRateLimitValue,
    writeLimiter,
} from "../src/api/v1/middleware/rateLimiter";

describe("rateLimiter middleware", (): void => {
    it("should allow requests under the limit and set RateLimit headers", async (): Promise<void> => {
        // Arrange
        const testApp: Express = express();
        testApp.use(createRateLimiter(60000, 5));
        testApp.get("/ping", (_req: Request, res: Response): void => {
            res.status(200).json({ ok: true });
        });

        // Act
        const response: SupertestResponse = await request(testApp).get("/ping");

        // Assert
        expect(response.status).toBe(200);
        expect(response.headers["ratelimit-limit"]).toBe("5");
        expect(response.headers["ratelimit-remaining"]).toBe("4");
    });

    it("should return 429 when the rate limit is exceeded", async (): Promise<void> => {
        // Arrange
        const testApp: Express = express();
        testApp.use(createRateLimiter(60000, 2));
        testApp.get("/ping", (_req: Request, res: Response): void => {
            res.status(200).json({ ok: true });
        });

        // Act
        await request(testApp).get("/ping");
        await request(testApp).get("/ping");
        const blockedResponse: SupertestResponse = await request(testApp).get(
            "/ping"
        );

        // Assert
        expect(blockedResponse.status).toBe(429);
        expect(blockedResponse.body.success).toBe(false);
        expect(blockedResponse.body.error.code).toBe("RATE_LIMIT_EXCEEDED");
    });

    it("should parse valid positive env values and fall back on invalid values", (): void => {
        // Arrange & Act & Assert
        expect(parseRateLimitValue("25", 20)).toBe(25);
        expect(parseRateLimitValue(undefined, 20)).toBe(20);
        expect(parseRateLimitValue("-5", 20)).toBe(20);
        expect(parseRateLimitValue("abc", 20)).toBe(20);
    });

    it("should apply a stricter limit via writeLimiter", async (): Promise<void> => {
        // Arrange
        const testApp: Express = express();
        testApp.post("/items", writeLimiter, (_req: Request, res: Response): void => {
            res.status(201).json({ created: true });
        });

        // Act
        const response: SupertestResponse = await request(testApp).post("/items");

        // Assert
        expect(response.status).toBe(201);
        expect(Number(response.headers["ratelimit-limit"])).toBeLessThanOrEqual(20);
    });
});
