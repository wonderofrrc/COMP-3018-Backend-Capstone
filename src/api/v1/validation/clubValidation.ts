import Joi from "joi";

const validCategories: string[] = [
    "academic",
    "sports",
    "arts",
    "technology",
    "social",
    "other",
];

export const clubSchemas = {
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
