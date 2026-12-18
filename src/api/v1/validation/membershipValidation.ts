import Joi from "joi";

const validStatuses: string[] = ["pending", "active", "rejected"];

export const membershipSchemas = {
    create: {
        body: Joi.object({
            clubId: Joi.string().required(),
            userId: Joi.string().required(),
            status: Joi.string()
                .valid(...validStatuses)
                .default("pending"),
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
            status: Joi.string()
                .valid(...validStatuses)
                .required(),
        }),
    },

    delete: {
        params: Joi.object({
            id: Joi.string().required(),
        }),
    },
};
