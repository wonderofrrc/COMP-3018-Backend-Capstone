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
 *     description: Returns events with optional filtering and sorting. Requires student, organizer, or admin role.
 *     tags: [Events]
 *     parameters:
 *       - name: clubId
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *       - name: status
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [scheduled, cancelled, completed]
 *       - name: sortBy
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [title, date, capacity]
 *       - name: order
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       '200':
 *         description: List of events
 *       '400':
 *         description: Invalid query parameter
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Creates a new club event. Requires organizer or admin role. Subject to write rate limit.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Club not found
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Returns a single event. Requires student, organizer, or admin role.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Event not found
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Updates an existing event. Requires organizer or admin role. Subject to write rate limit.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Event not found
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Deletes an event by ID. Requires organizer or admin role. Subject to write rate limit.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Event not found
 *       '429':
 *         description: Rate limit exceeded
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
