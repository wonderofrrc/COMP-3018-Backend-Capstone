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
 *     tags: [Clubs]
 *     responses:
 *       '200':
 *         description: List of clubs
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
 *       '404':
 *         description: Club not found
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
 *       '404':
 *         description: Club not found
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
 *       '404':
 *         description: Club not found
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
