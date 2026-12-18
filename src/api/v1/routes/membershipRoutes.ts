import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import { writeLimiter } from "../middleware/rateLimiter";
import { validateRequest } from "../middleware/validateRequest";
import { membershipSchemas } from "../validation/membershipValidation";
import * as membershipController from "../controllers/membershipController";

const router: Router = express.Router();

/**
 * @openapi
 * /memberships:
 *   get:
 *     summary: Get all memberships
 *     tags: [Memberships]
 *     responses:
 *       '200':
 *         description: List of memberships
 */
router.get(
    "/",
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(membershipSchemas.list),
    membershipController.getAllMemberships
);

/**
 * @openapi
 * /memberships:
 *   post:
 *     summary: Create a membership request
 *     tags: [Memberships]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/MembershipInput'
 *     responses:
 *       '201':
 *         description: Membership created
 *       '400':
 *         description: Validation error
 */
router.post(
    "/",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["student", "organizer", "admin"] }),
    validateRequest(membershipSchemas.create),
    membershipController.createMembership
);

/**
 * @openapi
 * /memberships/{id}:
 *   get:
 *     summary: Get a membership by ID
 *     tags: [Memberships]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Membership retrieved
 *       '404':
 *         description: Membership not found
 */
router.get(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(membershipSchemas.getById),
    membershipController.getMembershipById
);

/**
 * @openapi
 * /memberships/{id}:
 *   put:
 *     summary: Update a membership status
 *     tags: [Memberships]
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
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [pending, active, rejected]
 *     responses:
 *       '200':
 *         description: Membership updated
 *       '400':
 *         description: Validation error
 *       '404':
 *         description: Membership not found
 */
router.put(
    "/:id",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(membershipSchemas.update),
    membershipController.updateMembership
);

/**
 * @openapi
 * /memberships/{id}:
 *   delete:
 *     summary: Delete a membership
 *     tags: [Memberships]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: Membership deleted
 *       '404':
 *         description: Membership not found
 */
router.delete(
    "/:id",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    validateRequest(membershipSchemas.delete),
    membershipController.deleteMembership
);

export default router;
