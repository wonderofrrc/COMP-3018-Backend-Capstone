import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import { writeLimiter } from "../middleware/rateLimiter";
import { validateRequest } from "../middleware/validateRequest";
import { clubSchemas } from "../validation/clubValidation";
import * as clubController from "../controllers/clubController";

const router: Router = express.Router();

/**
 * @openapi
 * /clubs:
 *   get:
 *     summary: Get all clubs
 *     description: Returns clubs with optional category filtering and sorting. Requires student, organizer, or admin role.
 *     tags: [Clubs]
 *     parameters:
 *       - name: category
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [academic, sports, arts, technology, social, other]
 *       - name: sortBy
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [name, category]
 *       - name: order
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *     responses:
 *       '200':
 *         description: List of clubs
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
    validateRequest(clubSchemas.list),
    clubController.getAllClubs
);

/**
 * @openapi
 * /clubs:
 *   post:
 *     summary: Create a club
 *     description: Creates a new campus club. Requires organizer or admin role. Subject to write rate limit.
 *     tags: [Clubs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ClubInput'
 *     responses:
 *       '201':
 *         description: Club created
 *       '400':
 *         description: Validation error
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '429':
 *         description: Rate limit exceeded
 */
router.post(
    "/",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(clubSchemas.create),
    clubController.createClub
);

/**
 * @openapi
 * /clubs/{id}:
 *   get:
 *     summary: Get a club by ID
 *     description: Returns a single club. Requires student, organizer, or admin role.
 *     tags: [Clubs]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Club retrieved
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Club not found
 *       '429':
 *         description: Rate limit exceeded
 */
router.get(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["student", "organizer", "admin"] }),
    validateRequest(clubSchemas.getById),
    clubController.getClubById
);

/**
 * @openapi
 * /clubs/{id}:
 *   put:
 *     summary: Update a club
 *     description: Updates an existing club. Requires organizer or admin role. Subject to write rate limit.
 *     tags: [Clubs]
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
 *             $ref: '#/components/schemas/ClubInput'
 *     responses:
 *       '200':
 *         description: Club updated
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
router.put(
    "/:id",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(clubSchemas.update),
    clubController.updateClub
);

/**
 * @openapi
 * /clubs/{id}:
 *   delete:
 *     summary: Delete a club
 *     description: Deletes a club by ID. Requires admin role. Subject to write rate limit.
 *     tags: [Clubs]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Club deleted
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Club not found
 *       '429':
 *         description: Rate limit exceeded
 */
router.delete(
    "/:id",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    validateRequest(clubSchemas.delete),
    clubController.deleteClub
);

export default router;
