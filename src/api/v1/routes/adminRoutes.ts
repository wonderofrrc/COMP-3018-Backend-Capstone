import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import isAuthorized from "../middleware/authorize";
import { writeLimiter } from "../middleware/rateLimiter";
import { setCustomClaims } from "../controllers/adminController";

const router: Router = express.Router();

router.post(
    "/setCustomClaims",
    writeLimiter,
    authenticate,
    isAuthorized({ hasRole: ["admin"] }),
    setCustomClaims
);

export default router;
