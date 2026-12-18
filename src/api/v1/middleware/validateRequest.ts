import { Request, Response, NextFunction } from "express";
import { ObjectSchema, ValidationResult } from "joi";
import { MiddlewareFunction } from "../types/express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import { errorResponse } from "../models/responseModel";

export interface RequestSchemas {
    body?: ObjectSchema;
    params?: ObjectSchema;
    query?: ObjectSchema;
}

/**
 * Validates request body, params, and query against Joi schemas.
 * @param schemas - Joi schemas for body, params, and query
 * @returns Express middleware function
 */
export const validateRequest = (schemas: RequestSchemas): MiddlewareFunction => {
    return (req: Request, res: Response, next: NextFunction): void => {
        const errors: string[] = [];

        if (schemas.body) {
            const result: ValidationResult = schemas.body.validate(req.body, {
                abortEarly: false,
                stripUnknown: true,
            });
            if (result.error) {
                errors.push(
                    ...result.error.details.map(
                        (detail: { message: string }): string => detail.message
                    )
                );
            } else {
                req.body = result.value;
            }
        }

        if (schemas.params) {
            const result: ValidationResult = schemas.params.validate(
                req.params,
                {
                    abortEarly: false,
                }
            );
            if (result.error) {
                errors.push(
                    ...result.error.details.map(
                        (detail: { message: string }): string => detail.message
                    )
                );
            }
        }

        if (schemas.query) {
            const result: ValidationResult = schemas.query.validate(req.query, {
                abortEarly: false,
                stripUnknown: true,
            });
            if (result.error) {
                errors.push(
                    ...result.error.details.map(
                        (detail: { message: string }): string => detail.message
                    )
                );
            }
        }

        if (errors.length > 0) {
            res.status(HTTP_STATUS.BAD_REQUEST).json(
                errorResponse(
                    `Validation error: ${errors.join(", ")}`,
                    "VALIDATION_ERROR"
                )
            );
            return;
        }

        next();
    };
};
