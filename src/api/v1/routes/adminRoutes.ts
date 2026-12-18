import express, { Router } from "express";
import authenticate from "../middleware/authenticate";
import { setCustomClaims } from "../controllers/adminController";

const router: Router = express.Router();

router.post("/setCustomClaims", authenticate, setCustomClaims);

export default router;
