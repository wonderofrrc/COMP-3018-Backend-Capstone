import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import * as clubService from "../services/clubService";
import { Club } from "../models/clubModel";
import { successResponse } from "../models/responseModel";
import { AppError } from "../errors/errors";

/**
 * Handles GET /api/v1/clubs.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const getAllClubs = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const options: clubService.ClubQueryOptions = {
            category: req.query.category as string | undefined,
            sortBy: req.query.sortBy as "name" | "category" | undefined,
            order: req.query.order as "asc" | "desc" | undefined,
        };
        const clubs: Club[] = await clubService.getAllClubs(options);
        res.status(HTTP_STATUS.OK).json(
            successResponse(clubs, "Clubs retrieved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles GET /api/v1/clubs/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const getClubById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const club: Club | null = await clubService.getClubById(id);

        if (!club) {
            next(new AppError("Club not found", "CLUB_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(club, "Club retrieved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles POST /api/v1/clubs.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const createClub = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const clubInput: clubService.CreateClubInput = req.body;
        const newClub: Club = await clubService.createClub(clubInput);

        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newClub, "Club created")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles PUT /api/v1/clubs/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const updateClub = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const clubInput: clubService.UpdateClubInput = req.body;
        const updatedClub: Club | null = await clubService.updateClub(
            id,
            clubInput
        );

        if (!updatedClub) {
            next(new AppError("Club not found", "CLUB_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(updatedClub, "Club updated")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles DELETE /api/v1/clubs/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const deleteClub = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const deleted: boolean = await clubService.deleteClub(id);

        if (!deleted) {
            next(new AppError("Club not found", "CLUB_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(undefined, "Club deleted")
        );
    } catch (error: unknown) {
        next(error);
    }
};
