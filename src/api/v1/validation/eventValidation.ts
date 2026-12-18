import Joi from "joi";

/**
 * @openapi
 * components:
 *   schemas:
 *     Event:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "event1"
 *         clubId:
 *           type: string
 *           example: "club1"
 *         title:
 *           type: string
 *           example: "Chess Tournament"
 *         description:
 *           type: string
 *         date:
 *           type: string
 *           format: date-time
 *         location:
 *           type: string
 *           example: "Student Hall"
 *         capacity:
 *           type: integer
 *           example: 50
 *         status:
 *           type: string
 *           enum: [scheduled, cancelled, completed]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     EventInput:
 *       type: object
 *       required: [clubId, title, description, date, location, capacity]
 *       properties:
 *         clubId:
 *           type: string
 *         title:
 *           type: string
 *           minLength: 3
 *           maxLength: 100
 *         description:
 *           type: string
 *           maxLength: 500
 *         date:
 *           type: string
 *           format: date-time
 *         location:
 *           type: string
 *         capacity:
 *           type: integer
 *           minimum: 1
 *           maximum: 1000
 *         status:
 *           type: string
 *           enum: [scheduled, cancelled, completed]
 */

const validStatuses: string[] = ["scheduled", "cancelled", "completed"];

export const eventSchemas: Record<
    "list" | "create" | "getById" | "update" | "delete",
    {
        body?: Joi.ObjectSchema;
        params?: Joi.ObjectSchema;
        query?: Joi.ObjectSchema;
    }
> = {
    list: {
        query: Joi.object({
            clubId: Joi.string(),
            status: Joi.string().valid(...validStatuses),
            sortBy: Joi.string().valid("title", "date", "capacity"),
            order: Joi.string().valid("asc", "desc"),
        }),
    },

    create: {
        body: Joi.object({
            clubId: Joi.string().required(),
            title: Joi.string().min(3).max(100).required(),
            description: Joi.string().max(500).required(),
            date: Joi.date().iso().greater("now").required(),
            location: Joi.string().max(150).required(),
            capacity: Joi.number().integer().min(1).max(1000).required(),
            status: Joi.string()
                .valid(...validStatuses)
                .default("scheduled"),
        }),
    },

    getById: {
        params: Joi.object({
            id: Joi.string().required(),
        }),
    },

    update: {
        params: Joi.object({
            id: Joi.string().required(),
        }),
        body: Joi.object({
            clubId: Joi.string(),
            title: Joi.string().min(3).max(100),
            description: Joi.string().max(500),
            date: Joi.date().iso().greater("now"),
            location: Joi.string().max(150),
            capacity: Joi.number().integer().min(1).max(1000),
            status: Joi.string().valid(...validStatuses),
        }).min(1),
    },

    delete: {
        params: Joi.object({
            id: Joi.string().required(),
        }),
    },
};
