import { HTTP_STATUS } from "../../../constants/httpConstants";

/**
 * Base application error with an error code and HTTP status.
 */
export class AppError extends Error {
    /**
     * Creates an AppError instance.
     * @param message - Error message
     * @param code - Machine-readable error code
     * @param statusCode - HTTP status code
     */
    constructor(
        public message: string,
        public code: string,
        public statusCode: number
    ) {
        super(message);
        this.name = this.constructor.name;
        Object.setPrototypeOf(this, new.target.prototype);
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Error thrown by repository data access methods.
 */
export class RepositoryError extends AppError {
    /**
     * Creates a RepositoryError instance.
     * @param message - Error message
     * @param code - Error code
     * @param statusCode - HTTP status code
     */
    constructor(
        message: string,
        code: string,
        statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR
    ) {
        super(message, code, statusCode);
    }
}

/**
 * Error thrown by service layer business logic.
 */
export class ServiceError extends AppError {
    /**
     * Creates a ServiceError instance.
     * @param message - Error message
     * @param code - Error code
     * @param statusCode - HTTP status code
     */
    constructor(
        message: string,
        code: string = "SERVICE_ERROR",
        statusCode: number = HTTP_STATUS.INTERNAL_SERVER_ERROR
    ) {
        super(message, code, statusCode);
    }
}

/**
 * Error thrown when authentication fails (401).
 */
export class AuthenticationError extends AppError {
    /**
     * Creates an AuthenticationError instance.
     * @param message - Error message
     * @param code - Error code
     * @param statusCode - HTTP status code
     */
    constructor(
        message: string,
        code: string = "AUTHENTICATION_ERROR",
        statusCode: number = HTTP_STATUS.UNAUTHORIZED
    ) {
        super(message, code, statusCode);
    }
}

/**
 * Error thrown when authorization fails (403).
 */
export class AuthorizationError extends AppError {
    /**
     * Creates an AuthorizationError instance.
     * @param message - Error message
     * @param code - Error code
     * @param statusCode - HTTP status code
     */
    constructor(
        message: string,
        code: string = "AUTHORIZATION_ERROR",
        statusCode: number = HTTP_STATUS.FORBIDDEN
    ) {
        super(message, code, statusCode);
    }
}
