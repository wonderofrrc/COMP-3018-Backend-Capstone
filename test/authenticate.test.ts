import { Request, Response, NextFunction } from "express";
import request, { Response as SupertestResponse } from "supertest";
import app from "../src/app";
import authenticate from "../src/api/v1/middleware/authenticate";
import { auth } from "../config/firebaseConfig";
import { AuthenticationError } from "../src/api/v1/errors/errors";

describe("authenticate middleware", (): void => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: jest.Mock;

    beforeEach((): void => {
        mockRequest = { headers: {} };
        mockResponse = { locals: {} };
        nextFunction = jest.fn();
    });

    it("should pass TOKEN_NOT_FOUND when no token is provided", async (): Promise<void> => {
        // Arrange

        // Act
        await authenticate(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(nextFunction).toHaveBeenCalledWith(
            expect.any(AuthenticationError)
        );
        const error: AuthenticationError = nextFunction.mock
            .calls[0][0] as AuthenticationError;
        expect(error.code).toBe("TOKEN_NOT_FOUND");
        expect(error.statusCode).toBe(401);
    });

    it("should pass TOKEN_INVALID when token verification fails", async (): Promise<void> => {
        // Arrange
        mockRequest.headers = { authorization: "Bearer bad-token" };
        (auth.verifyIdToken as jest.Mock).mockRejectedValueOnce(
            new Error("Invalid token")
        );

        // Act
        await authenticate(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        const error: AuthenticationError = nextFunction.mock
            .calls[0][0] as AuthenticationError;
        expect(error.code).toBe("TOKEN_INVALID");
    });

    it("should set uid and role on res.locals when token is valid", async (): Promise<void> => {
        // Arrange
        mockRequest.headers = { authorization: "Bearer good-token" };
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "user-123",
            role: "admin",
        });

        // Act
        await authenticate(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(mockResponse.locals).toEqual({
            uid: "user-123",
            role: "admin",
        });
        expect(nextFunction).toHaveBeenCalledWith();
    });

    it("should return user details on GET /api/v1/users/:id", async (): Promise<void> => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "admin-1",
            role: "admin",
        });
        (auth.getUser as jest.Mock).mockResolvedValueOnce({
            uid: "user-1",
            email: "student@example.com",
        });

        // Act
        const response: SupertestResponse = await request(app)
            .get("/api/v1/users/user-1")
            .set("Authorization", "Bearer valid-token");

        // Assert
        expect(response.status).toBe(200);
        expect(response.body.data.uid).toBe("user-1");
    });

    it("should set custom claims on POST /api/v1/admin/setCustomClaims", async (): Promise<void> => {
        // Arrange
        (auth.verifyIdToken as jest.Mock).mockResolvedValueOnce({
            uid: "admin-1",
            role: "admin",
        });
        (auth.setCustomUserClaims as jest.Mock).mockResolvedValueOnce(undefined);

        // Act
        const response: SupertestResponse = await request(app)
            .post("/api/v1/admin/setCustomClaims")
            .set("Authorization", "Bearer valid-token")
            .send({ uid: "user-1", claims: { role: "organizer" } });

        // Assert
        expect(response.status).toBe(200);
        expect(auth.setCustomUserClaims).toHaveBeenCalledWith("user-1", {
            role: "organizer",
        });
    });
});
