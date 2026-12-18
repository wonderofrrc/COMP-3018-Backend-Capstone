import swaggerJsdoc from "swagger-jsdoc";

const swaggerOptions: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Campus Clubs API Documentation",
            version: "1.0.0",
            description:
                "REST API for managing campus clubs, club events, and student memberships.",
        },
        servers: [
            {
                url:
                    process.env.SWAGGER_SERVER_URL ||
                    "http://localhost:3000/api/v1",
                description: "API server",
            },
        ],
    },
    apis: ["./src/api/v1/routes/*.ts", "./src/api/v1/validation/*.ts"],
};

/**
 * Generates the OpenAPI specification object from JSDoc annotations.
 * @returns OpenAPI specification object
 */
export const generateSwaggerSpec = (): object => {
    return swaggerJsdoc(swaggerOptions);
};
