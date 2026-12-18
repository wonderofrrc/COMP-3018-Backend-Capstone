import { Request, Response, NextFunction } from "express";
import { AuthorizationOptions } from "../models/authorizationOptions";
import { MiddlewareFunction } from "../types/express";
import { AuthorizationError } from "../errors/errors";

/**
 * Checks whether the authenticated user has one of the required roles.
 * @param opts - Allowed roles and optional same-user override
 * @returns Express middleware function
 */
const isAuthorized = (opts: AuthorizationOptions): MiddlewareFunction => {
    return (req: Request, res: Response, next: NextFunction): void => {
        try {
            const { role, uid }: { role?: string; uid?: string } = res.locals;
            const userId: string | undefined = req.params.id as
                | string
                | undefined;

            if (opts.allowSameUser && userId && uid === userId) {
                next();
                return;
            }

            if (!role) {
                throw new AuthorizationError(
                    "Forbidden: No role found",
                    "ROLE_NOT_FOUND"
                );
            }

            if (
                opts.hasRole.includes(role as "admin" | "organizer" | "student")
            ) {
                next();
                return;
            }

            throw new AuthorizationError(
                "Forbidden: Insufficient role",
                "INSUFFICIENT_ROLE"
            );
        } catch (error: unknown) {
            next(error);
        }
    };
};

export default isAuthorized;
