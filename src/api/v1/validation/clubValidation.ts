import Joi from "joi";

/**
 * @openapi
 * components:
 *   schemas:
 *     Club:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "club1"
 *         name:
 *           type: string
 *           example: "Chess Club"
 *         description:
 *           type: string
 *           example: "Weekly campus chess matches"
 *         category:
 *           type: string
 *           enum: [academic, sports, arts, technology, social, other]
 *         meetingLocation:
 *           type: string
 *           example: "Room 201"
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     ClubInput:
 *       type: object
 *       required: [name, description, category]
 *       properties:
 *         name:
 *           type: string
 *           minLength: 3
 *           maxLength: 100
 *         description:
 *           type: string
 *           maxLength: 500
 *         category:
 *           type: string
 *           enum: [academic, sports, arts, technology, social, other]
 *         meetingLocation:
 *           type: string
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           example: false
 *         error:
 *           type: object
 *           properties:
 *             message:
 *               type: string
 *             code:
 *               type: string
 *         timestamp:
 *           type: string
 *           format: date-time
 */

const validCategories: string[] = [
    "academic",
    "sports",
    "arts",
    "technology",
    "social",
    "other",
];

export const clubSchemas: Record<
    "list" | "create" | "getById" | "update" | "delete",
    {
        body?: Joi.ObjectSchema;
        params?: Joi.ObjectSchema;
        query?: Joi.ObjectSchema;
    }
> = {
    list: {
        query: Joi.object({
            category: Joi.string().valid(...validCategories),
            sortBy: Joi.string().valid("name", "category"),
            order: Joi.string().valid("asc", "desc"),
        }),
    },

    create: {
        body: Joi.object({
            name: Joi.string().min(3).max(100).required(),
            description: Joi.string().max(500).required(),
            category: Joi.string()
                .valid(...validCategories)
                .required(),
            meetingLocation: Joi.string().max(150).optional(),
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
            name: Joi.string().min(3).max(100),
            description: Joi.string().max(500),
            category: Joi.string().valid(...validCategories),
            meetingLocation: Joi.string().max(150),
        }).min(1),
    },

    delete: {
        params: Joi.object({
            id: Joi.string().required(),
        }),
    },
};
