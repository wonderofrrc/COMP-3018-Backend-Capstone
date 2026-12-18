import dotenv from "dotenv";

dotenv.config();

import express, { Express } from "express";
import healthRouter from "./api/v1/routes/healthRoutes";

const app: Express = express();

app.use(express.json());
app.use("/api/v1", healthRouter);

export default app;
