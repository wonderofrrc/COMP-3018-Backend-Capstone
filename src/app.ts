import dotenv from "dotenv";

dotenv.config();

import express, { Express } from "express";
import cors from "cors";
import { getHelmetConfig } from "../config/helmetConfig";
import { getCorsOptions } from "../config/corsConfig";
import setupSwagger from "../config/swagger";
import {
    accessLogger,
    errorLogger,
    consoleLogger,
} from "./api/v1/middleware/logger";
import errorHandler from "./api/v1/middleware/errorHandler";
import { apiLimiter } from "./api/v1/middleware/rateLimiter";
import healthRouter from "./api/v1/routes/healthRoutes";
import clubRouter from "./api/v1/routes/clubRoutes";
import eventRouter from "./api/v1/routes/eventRoutes";
import membershipRouter from "./api/v1/routes/membershipRoutes";

const app: Express = express();

app.use(getHelmetConfig());
app.use(cors(getCorsOptions()));

if (process.env.NODE_ENV === "production") {
    app.use(accessLogger);
    app.use(errorLogger);
} else {
    app.use(consoleLogger);
}

app.use(express.json());
app.use("/api/v1", apiLimiter);
app.use("/api/v1", healthRouter);
app.use("/api/v1/clubs", clubRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/memberships", membershipRouter);
setupSwagger(app);
app.use(errorHandler);

export default app;
