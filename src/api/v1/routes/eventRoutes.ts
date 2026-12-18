import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import { writeLimiter } from "../middleware/rateLimiter";
import { validateRequest } from "../middleware/validateRequest";
import { eventSchemas } from "../validation/eventValidation";
import * as eventController from "../controllers/eventController";

const router: Router = express.Router();

/**
 * @openapi
 * /events:
 *   get:
 *     summary: Get all events
 *     tags: [Events]
 *     responses:
 *       '200':
 *         description: List of events
 */
router.get(
    "/",
    authenticate,
    isAuthorized({ hasRole: ["student", "organizer", "admin"] }),
    validateRequest(eventSchemas.list),
    eventController.getAllEvents
);

/**
 * @openapi
 * /events:
 *   post:
 *     summary: Create an event
 *     tags: [Events]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventInput'
 *     responses:
 *       '201':
 *         description: Event created
 *       '400':
 *         description: Validation error
 */
router.post(
    "/",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(eventSchemas.create),
    eventController.createEvent
);

/**
 * @openapi
 * /events/{id}:
 *   get:
 *     summary: Get an event by ID
 *     tags: [Events]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Event retrieved
 *       '404':
 *         description: Event not found
 */
router.get(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["student", "organizer", "admin"] }),
    validateRequest(eventSchemas.getById),
    eventController.getEventById
);

/**
 * @openapi
 * /events/{id}:
 *   put:
 *     summary: Update an event
 *     tags: [Events]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/EventInput'
 *     responses:
 *       '200':
 *         description: Event updated
 *       '400':
 *         description: Validation error
 *       '404':
 *         description: Event not found
 */
router.put(
    "/:id",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(eventSchemas.update),
    eventController.updateEvent
);

/**
 * @openapi
 * /events/{id}:
 *   delete:
 *     summary: Delete an event
 *     tags: [Events]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Event deleted
 *       '404':
 *         description: Event not found
 */
router.delete(
    "/:id",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(eventSchemas.delete),
    eventController.deleteEvent
);

export default router;
