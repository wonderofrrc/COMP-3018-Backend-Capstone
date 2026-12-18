export interface ApiResponse<T> {
    status: string;
    data?: T;
    message?: string;
}

export interface ErrorResponse {
    success: false;
    error: {
        message: string;
        code: string;
    };
    timestamp: string;
}

/**
 * Creates a standardized success JSON response object.
 * @param data - Optional payload data
 * @param message - Optional success message
 * @returns Formatted ApiResponse object
 */
export const successResponse = <T>(
    data?: T,
    message?: string
): ApiResponse<T> => ({
    status: "success",
    data,
    message,
});

/**
 * Creates a standardized error JSON response object.
 * @param message - Error message
 * @param code - Error code
 * @returns Formatted ErrorResponse object
 */
export const errorResponse = (
    message: string,
    code: string
): ErrorResponse => ({
    success: false,
    error: {
        message,
        code,
    },
    timestamp: new Date().toISOString(),
});
