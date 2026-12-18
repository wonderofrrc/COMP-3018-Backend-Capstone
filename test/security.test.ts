import request, { Response } from "supertest";
import app from "../src/app";

describe("Security headers and CORS", (): void => {
    it("should set Helmet security headers on responses", async (): Promise<void> => {
        // Arrange

        // Act
        const response: Response = await request(app).get("/api/v1/health");

        // Assert
        expect(response.status).toBe(200);
        expect(response.headers["x-content-type-options"]).toBe("nosniff");
        expect(response.headers["x-frame-options"]).toBe("DENY");
        expect(response.headers["strict-transport-security"]).toContain(
            "max-age=31536000"
        );
        expect(response.headers["x-powered-by"]).toBeUndefined();
    });

    it("should allow requests from a configured CORS origin", async (): Promise<void> => {
        // Arrange
        const allowedOrigin: string = "http://localhost:5173";

        // Act
        const response: Response = await request(app)
            .get("/api/v1/health")
            .set("Origin", allowedOrigin);

        // Assert
        expect(response.status).toBe(200);
        expect(response.headers["access-control-allow-origin"]).toBe(
            allowedOrigin
        );
    });

    it("should handle CORS preflight OPTIONS requests", async (): Promise<void> => {
        // Arrange
        const allowedOrigin: string = "http://localhost:5173";

        // Act
        const response: Response = await request(app)
            .options("/api/v1/health")
            .set("Origin", allowedOrigin)
            .set("Access-Control-Request-Method", "GET")
            .set("Access-Control-Request-Headers", "Content-Type");

        // Assert
        expect(response.headers["access-control-allow-origin"]).toBe(
            allowedOrigin
        );
        expect(response.headers["access-control-allow-methods"]).toContain(
            "GET"
        );
    });
});
