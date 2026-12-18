import { Request, Response, NextFunction } from "express";
import isAuthorized from "../src/api/v1/middleware/authorize";
import { AuthorizationError } from "../src/api/v1/errors/errors";
import { MiddlewareFunction } from "../src/api/v1/types/express";

describe("isAuthorized middleware", (): void => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: jest.Mock;

    beforeEach((): void => {
        mockRequest = { params: {} };
        mockResponse = { locals: {} };
        nextFunction = jest.fn();
    });

    it("should call next() when user has an allowed role", (): void => {
        // Arrange
        mockResponse.locals = { uid: "user1", role: "organizer" };
        const middleware: MiddlewareFunction = isAuthorized({
            hasRole: ["organizer", "admin"],
        });

        // Act
        middleware(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(nextFunction).toHaveBeenCalledWith();
    });

    it("should allow same user when allowSameUser is true", (): void => {
        // Arrange
        mockRequest.params = { id: "user1" };
        mockResponse.locals = { uid: "user1", role: "student" };
        const middleware: MiddlewareFunction = isAuthorized({
            hasRole: ["admin"],
            allowSameUser: true,
        });

        // Act
        middleware(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(nextFunction).toHaveBeenCalledWith();
    });

    it("should pass ROLE_NOT_FOUND when no role is set", (): void => {
        // Arrange
        mockResponse.locals = { uid: "user1" };
        const middleware: MiddlewareFunction = isAuthorized({
            hasRole: ["admin"],
        });

        // Act
        middleware(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        const error: AuthorizationError = nextFunction.mock
            .calls[0][0] as AuthorizationError;
        expect(error).toBeInstanceOf(AuthorizationError);
        expect(error.code).toBe("ROLE_NOT_FOUND");
        expect(error.statusCode).toBe(403);
    });

    it("should pass INSUFFICIENT_ROLE when role is not allowed", (): void => {
        // Arrange
        mockResponse.locals = { uid: "user1", role: "student" };
        const middleware: MiddlewareFunction = isAuthorized({
            hasRole: ["admin"],
        });

        // Act
        middleware(
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        const error: AuthorizationError = nextFunction.mock
            .calls[0][0] as AuthorizationError;
        expect(error).toBeInstanceOf(AuthorizationError);
        expect(error.code).toBe("INSUFFICIENT_ROLE");
        expect(error.statusCode).toBe(403);
    });
});
