import Joi from "joi";
import { generalfields } from "../../middleware/auth.middleware.js";

export const messageschema = Joi.object({
    content:Joi.string().min(3).max(1000),
    receiver:generalfields.object_id.required(),
    sender:generalfields.object_id
})