import Joi from "joi";

const validStatuses: string[] = ["scheduled", "cancelled", "completed"];

export const eventSchemas = {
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
