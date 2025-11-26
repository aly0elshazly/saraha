import { User } from "../db/models/user.model.js";
import { verifytoken } from "../utils/token/index.js";
import { Token } from "../db/models/token.model.js";
import Joi from "joi";
export const isAuthenticated = async(req,res,next)=>{
        const token = req.headers.authorization;
        if(!token){
            throw new Error("Token not found",{cause:401});
        }
        const payload = verifytoken(token);
        const blockedtoken = await Token.findOne({token,type:"access"});
        if(blockedtoken){
            throw new Error("invalid token",{cause:401});
        }
        const userexist = await User.findById(payload.id);
        
        if(!userexist){
            throw new Error("User does not exist",{cause:401});
        }
        const tokenissuedat = new Date(payload.iat * 1000)
        
        
        if(userexist.credintialUpdatedAt > tokenissuedat){
            throw new Error(" token expired",{cause:401});
        }
        req.user = userexist;
        return next();
    }

export const generalfields = {
    email:Joi.string().email(),
    phonenumber:Joi.string().length(11),
    password:Joi.string().regex(/^[a-zA-Z0-9]{3,30}$/),
    fullname:Joi.string().min(3).max(50),
    dob:Joi.date(),
    otp:Joi.string().length(5),
    repassword:(ref)=>Joi.string().min(8).valid(Joi.ref(ref)),
    object_id:Joi.string().hex().length(24)


}

    
