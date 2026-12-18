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
 *     description: Returns memberships with optional filtering. Requires organizer or admin role.
 *     tags: [Memberships]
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
 *           enum: [pending, active, rejected]
 *     responses:
 *       '200':
 *         description: List of memberships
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
    isAuthorized({ hasRole: ["organizer", "admin"] }),
    validateRequest(membershipSchemas.list),
    membershipController.getAllMemberships
);

/**
 * @openapi
 * /memberships:
 *   post:
 *     summary: Create a membership request
 *     description: Creates a club membership request. Requires student, organizer, or admin role. Subject to write rate limit.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Club not found
 *       '409':
 *         description: Duplicate membership
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Returns a single membership. Requires organizer or admin role.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Membership not found
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Approves or rejects a membership request. Requires organizer or admin role. Subject to write rate limit.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Membership not found
 *       '429':
 *         description: Rate limit exceeded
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
 *     description: Deletes a membership by ID. Requires admin role. Subject to write rate limit.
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
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: Membership not found
 *       '429':
 *         description: Rate limit exceeded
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
