import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import * as membershipService from "../services/membershipService";
import { Membership } from "../models/membershipModel";
import { successResponse } from "../models/responseModel";
import { AppError } from "../errors/errors";

/**
 * Handles GET /api/v1/memberships.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const getAllMemberships = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const options: membershipService.MembershipQueryOptions = {
            clubId: req.query.clubId as string | undefined,
            status: req.query.status as string | undefined,
        };
        const memberships: Membership[] =
            await membershipService.getAllMemberships(options);
        res.status(HTTP_STATUS.OK).json(
            successResponse(memberships, "Memberships retrieved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles GET /api/v1/memberships/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const getMembershipById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const membership: Membership | null =
            await membershipService.getMembershipById(id);

        if (!membership) {
            next(
                new AppError(
                    "Membership not found",
                    "MEMBERSHIP_NOT_FOUND",
                    HTTP_STATUS.NOT_FOUND
                )
            );
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(membership, "Membership retrieved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles POST /api/v1/memberships.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const createMembership = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const input: membershipService.CreateMembershipInput = req.body;
        const newMembership: Membership =
            await membershipService.createMembership(input);

        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newMembership, "Membership created")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles PUT /api/v1/memberships/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const updateMembership = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const input: membershipService.UpdateMembershipInput = req.body;
        const updated: Membership | null =
            await membershipService.updateMembership(id, input);

        if (!updated) {
            next(
                new AppError(
                    "Membership not found",
                    "MEMBERSHIP_NOT_FOUND",
                    HTTP_STATUS.NOT_FOUND
                )
            );
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(updated, "Membership updated")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles DELETE /api/v1/memberships/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const deleteMembership = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const deleted: boolean = await membershipService.deleteMembership(id);

        if (!deleted) {
            next(
                new AppError(
                    "Membership not found",
                    "MEMBERSHIP_NOT_FOUND",
                    HTTP_STATUS.NOT_FOUND
                )
            );
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(undefined, "Membership deleted")
        );
    } catch (error: unknown) {
        next(error);
    }
};
