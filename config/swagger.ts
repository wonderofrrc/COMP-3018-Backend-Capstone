import swaggerUi from "swagger-ui-express";
import { Express } from "express";
import { generateSwaggerSpec } from "./swaggerOptions";

/**
 * Mounts Swagger UI documentation at /api-docs.
 * @param app - Express application instance
 * @returns void
 */
const setupSwagger = (app: Express): void => {
    const specs: object = generateSwaggerSpec();
    app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));
};

export default setupSwagger;
