import express, { Router } from "express";
import { validateRequest } from "../middleware/validateRequest";
import { clubSchemas } from "../validation/clubValidation";
import * as clubController from "../controllers/clubController";

const router: Router = express.Router();

router.get("/", clubController.getAllClubs);
router.post("/", validateRequest(clubSchemas.create), clubController.createClub);
router.get("/:id", validateRequest(clubSchemas.getById), clubController.getClubById);
router.put("/:id", validateRequest(clubSchemas.update), clubController.updateClub);
router.delete("/:id", validateRequest(clubSchemas.delete), clubController.deleteClub);

export default router;
