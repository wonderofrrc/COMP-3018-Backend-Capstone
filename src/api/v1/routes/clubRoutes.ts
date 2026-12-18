import express, { Router } from "express";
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
router.get("/", clubController.getAllClubs);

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
router.post("/", validateRequest(clubSchemas.create), clubController.createClub);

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
router.get("/:id", validateRequest(clubSchemas.getById), clubController.getClubById);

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
router.put("/:id", validateRequest(clubSchemas.update), clubController.updateClub);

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
router.delete("/:id", validateRequest(clubSchemas.delete), clubController.deleteClub);

export default router;
