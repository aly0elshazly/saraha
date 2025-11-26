import Joi from "joi"
import { generalfields } from "../../middleware/auth.middleware.js"
export const registerschema = Joi.object({
    fullname:generalfields.fullname.required(),
    email:generalfields.email,
    password:generalfields.password.required(),
    repassword:generalfields.repassword("password").required(),
    phonenumber:generalfields.phonenumber,
    dob:generalfields.dob
}).or('email','phonenumber').required()

export const loginschema = Joi.object({
    email:generalfields.email,
    phonenumber:generalfields.phonenumber,
    password:generalfields.password.required()
}).or('email','phonenumber').required()
export const resetpasswordschema = Joi.object({
    email:generalfields .email.required(),
    otp:generalfields.otp.required(),
    newpassword:generalfields.password.required(),
    repassword:generalfields.repassword("newpassword").required().required()
})
