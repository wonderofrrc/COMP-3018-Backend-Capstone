import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import { getUserDetails } from "../controllers/userController";

const router: Router = express.Router();

router.get("/:id", authenticate, getUserDetails);

export default router;
