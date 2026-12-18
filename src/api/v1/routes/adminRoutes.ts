import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import { writeLimiter } from "../middleware/rateLimiter";
import { setCustomClaims } from "../controllers/adminController";

const router: Router = express.Router();

/**
 * @openapi
 * /admin/setCustomClaims:
 *   post:
 *     summary: Set custom role claims for a user
 *     description: Assigns Firebase custom claims to a user. Requires admin role. Subject to write rate limit.
 *     tags: [Admin]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [uid, claims]
 *             properties:
 *               uid:
 *                 type: string
 *                 example: "user-123"
 *               claims:
 *                 type: object
 *                 properties:
 *                   role:
 *                     type: string
 *                     enum: [student, organizer, admin]
 *     responses:
 *       '200':
 *         description: Custom claims updated
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '429':
 *         description: Rate limit exceeded
 */
router.post(
    "/setCustomClaims",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    setCustomClaims
);

export default router;
