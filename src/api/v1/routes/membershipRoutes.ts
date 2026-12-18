import express, { Router } from "express";
import { validateRequest } from "../middleware/validateRequest";
import { membershipSchemas } from "../validation/membershipValidation";
import * as membershipController from "../controllers/membershipController";

const router: Router = express.Router();

router.get("/", membershipController.getAllMemberships);
router.post(
    "/",
    validateRequest(membershipSchemas.create),
    membershipController.createMembership
);
router.get(
    "/:id",
    validateRequest(membershipSchemas.getById),
    membershipController.getMembershipById
);
router.put(
    "/:id",
    validateRequest(membershipSchemas.update),
    membershipController.updateMembership
);
router.delete(
    "/:id",
    validateRequest(membershipSchemas.delete),
    membershipController.deleteMembership
);

export default router;
