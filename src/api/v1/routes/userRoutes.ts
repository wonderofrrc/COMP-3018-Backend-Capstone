import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import { getUserDetails } from "../controllers/userController";

const router: Router = express.Router();

/**
 * @openapi
 * /users/{id}:
 *   get:
 *     summary: Get Firebase user details
 *     description: Returns Firebase Auth user details. Allowed for admins or the authenticated user requesting their own ID.
 *     tags: [Users]
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       '200':
 *         description: User retrieved
 *       '401':
 *         description: Unauthorized
 *       '403':
 *         description: Forbidden
 *       '404':
 *         description: User not found
 *       '429':
 *         description: Rate limit exceeded
 */
router.get(
    "/:id",
    authenticate,
    isAuthorized({ hasRole: ["admin"], allowSameUser: true }),
    getUserDetails
);

export default router;
