import { Request, Response, NextFunction } from "express";
import { HTTP_STATUS } from "../../../constants/httpConstants";
import * as eventService from "../services/eventService";
import { ClubEvent } from "../models/eventModel";
import { successResponse } from "../models/responseModel";
import { AppError } from "../errors/errors";

/**
 * Handles GET /api/v1/events.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const getAllEvents = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const options: eventService.EventQueryOptions = {
            clubId: req.query.clubId as string | undefined,
            status: req.query.status as string | undefined,
            sortBy: req.query.sortBy as
                | "title"
                | "date"
                | "capacity"
                | undefined,
            order: req.query.order as "asc" | "desc" | undefined,
        };
        const events: ClubEvent[] = await eventService.getAllEvents(options);
        res.status(HTTP_STATUS.OK).json(
            successResponse(events, "Events retrieved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles GET /api/v1/events/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const getEventById = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const event: ClubEvent | null = await eventService.getEventById(id);

        if (!event) {
            next(new AppError("Event not found", "EVENT_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(event, "Event retrieved")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles POST /api/v1/events.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const createEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const eventInput: eventService.CreateEventInput = req.body;
        const newEvent: ClubEvent = await eventService.createEvent(eventInput);

        res.status(HTTP_STATUS.CREATED).json(
            successResponse(newEvent, "Event created")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles PUT /api/v1/events/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const updateEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const eventInput: eventService.UpdateEventInput = req.body;
        const updatedEvent: ClubEvent | null = await eventService.updateEvent(
            id,
            eventInput
        );

        if (!updatedEvent) {
            next(new AppError("Event not found", "EVENT_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(updatedEvent, "Event updated")
        );
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * Handles DELETE /api/v1/events/:id.
 * @param req - Express request object
 * @param res - Express response object
 * @param next - Express next function
 * @returns Promise resolving to void
 */
export const deleteEvent = async (
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        const id: string = req.params.id as string;
        const deleted: boolean = await eventService.deleteEvent(id);

        if (!deleted) {
            next(new AppError("Event not found", "EVENT_NOT_FOUND", HTTP_STATUS.NOT_FOUND));
            return;
        }

        res.status(HTTP_STATUS.OK).json(
            successResponse(undefined, "Event deleted")
        );
    } catch (error: unknown) {
        next(error);
    }
};
