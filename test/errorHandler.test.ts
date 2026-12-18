import { Request, Response, NextFunction } from "express";
import errorHandler from "../src/api/v1/middleware/errorHandler";
import {
    AuthenticationError,
    AuthorizationError,
    RepositoryError,
    ServiceError,
} from "../src/api/v1/errors/errors";
import { HTTP_STATUS } from "../src/constants/httpConstants";
import { getErrorMessage, getErrorCode } from "../src/api/v1/utils/errorUtils";

describe("errorHandler middleware", (): void => {
    let mockRequest: Partial<Request>;
    let mockResponse: Partial<Response>;
    let nextFunction: jest.Mock;
    let jsonMock: jest.Mock;
    let statusMock: jest.Mock;

    beforeEach((): void => {
        jsonMock = jest.fn();
        statusMock = jest.fn().mockReturnValue({ json: jsonMock });

        mockRequest = {};
        mockResponse = {
            status: statusMock,
        };
        nextFunction = jest.fn();
    });

    it("should handle AuthenticationError with 401 status", (): void => {
        // Arrange
        const error: AuthenticationError = new AuthenticationError(
            "Invalid token",
            "TOKEN_INVALID"
        );

        // Act
        errorHandler(
            error,
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(statusMock).toHaveBeenCalledWith(HTTP_STATUS.UNAUTHORIZED);
        expect(jsonMock).toHaveBeenCalledWith({
            success: false,
            error: {
                message: "Invalid token",
                code: "TOKEN_INVALID",
            },
            timestamp: expect.any(String),
        });
    });

    it("should handle AuthorizationError with 403 status", (): void => {
        // Arrange
        const error: AuthorizationError = new AuthorizationError(
            "Insufficient permissions",
            "INSUFFICIENT_ROLE"
        );

        // Act
        errorHandler(
            error,
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(statusMock).toHaveBeenCalledWith(HTTP_STATUS.FORBIDDEN);
        expect(jsonMock).toHaveBeenCalledWith({
            success: false,
            error: {
                message: "Insufficient permissions",
                code: "INSUFFICIENT_ROLE",
            },
            timestamp: expect.any(String),
        });
    });

    it("should handle generic Error with 500 status", (): void => {
        // Arrange
        const error: Error = new Error("Unexpected error");

        // Act
        errorHandler(
            error,
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(statusMock).toHaveBeenCalledWith(
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
        expect(jsonMock).toHaveBeenCalledWith({
            success: false,
            error: {
                message: "An unexpected error occurred",
                code: "UNKNOWN_ERROR",
            },
            timestamp: expect.any(String),
        });
    });

    it("should handle null error gracefully", (): void => {
        // Arrange

        // Act
        errorHandler(
            null,
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(statusMock).toHaveBeenCalledWith(
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
        expect(jsonMock).toHaveBeenCalledWith({
            success: false,
            error: {
                message: "An unexpected error occurred",
                code: "UNKNOWN_ERROR",
            },
            timestamp: expect.any(String),
        });
    });

    it("should handle ServiceError and RepositoryError with their status codes", (): void => {
        // Arrange
        const serviceErr: ServiceError = new ServiceError(
            "Conflict",
            "DUPLICATE_ITEM",
            HTTP_STATUS.CONFLICT
        );
        const repoErr: RepositoryError = new RepositoryError(
            "DB failed",
            "DB_ERROR"
        );

        // Act
        errorHandler(
            serviceErr,
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );
        errorHandler(
            repoErr,
            mockRequest as Request,
            mockResponse as Response,
            nextFunction as NextFunction
        );

        // Assert
        expect(statusMock).toHaveBeenNthCalledWith(1, HTTP_STATUS.CONFLICT);
        expect(statusMock).toHaveBeenNthCalledWith(
            2,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    });
});

describe("errorUtils", (): void => {
    it("should extract message from Error and non-Error values", (): void => {
        // Arrange
        const err: Error = new Error("Something broke");

        // Act & Assert
        expect(getErrorMessage(err)).toBe("Something broke");
        expect(getErrorMessage("plain string")).toBe("plain string");
    });

    it("should extract code from Error and return default when missing", (): void => {
        // Arrange
        const withCode: AuthenticationError = new AuthenticationError(
            "Denied",
            "TOKEN_INVALID"
        );
        const plainError: Error = new Error("No code");

        // Act & Assert
        expect(getErrorCode(withCode)).toBe("TOKEN_INVALID");
        expect(getErrorCode(plainError)).toBe("UNKNOWN_ERROR");
        expect(getErrorCode("other")).toBe("UNKNOWN_ERROR");
    });
});
