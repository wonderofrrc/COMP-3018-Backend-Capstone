import Joi from "joi";

/**
 * @openapi
 * components:
 *   schemas:
 *     Membership:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: "mem1"
 *         clubId:
 *           type: string
 *           example: "club1"
 *         userId:
 *           type: string
 *           example: "user1"
 *         status:
 *           type: string
 *           enum: [pending, active, rejected]
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *     MembershipInput:
 *       type: object
 *       required: [clubId, userId]
 *       properties:
 *         clubId:
 *           type: string
 *         userId:
 *           type: string
 *         status:
 *           type: string
 *           enum: [pending, active, rejected]
 */

const validStatuses: string[] = ["pending", "active", "rejected"];

export const membershipSchemas: Record<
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
        }),
    },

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
