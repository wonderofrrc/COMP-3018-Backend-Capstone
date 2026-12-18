/**
 * Extracts a readable message from an unknown error value.
 * @param error - Unknown thrown value
 * @returns Error message string
 */
export const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error) {
        return error.message;
    }
    return String(error);
};

/**
 * Extracts an error code from an unknown error value.
 * @param error - Unknown thrown value
 * @returns Error code string
 */
export const getErrorCode = (error: unknown): string => {
    if (error instanceof Error) {
        return (error as { code?: string }).code || "UNKNOWN_ERROR";
    }
    return "UNKNOWN_ERROR";
};
