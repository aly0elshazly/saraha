import { Token } from "../../db/models/token.model.js";
import { generatetokens } from "../token/index.js";
import { verifytoken } from "../token/index.js";
import fs from "fs";

export const errorhandler = (fn)=>{
        return (req,res,next)=>{
            fn(req,res,next).catch((error)=>{
                next(error);
            });
        }
}
export const globalerrorhandler = async(err,req,res,next)=>{
    try{if(err.message == "jwt expired"){
        const refreshToken = req.headers.refreshToken;
        const payload = verifytoken(refreshToken);
        const tokenexist = await Token.findOneAndDelete({
            token:refreshToken,
            user:payload.id,
            type:"refresh"

        });
        if(!tokenexist){
            throw new Error("invalid refresh token",{cause:401});
        }
        const accesstoken =  generatetokens({
            payload:{id:payload.id},
            options:{expiresIn:"15m"}
        });
        const newrefreshtoken =  generatetokens({
            payload:{id:payload.id},
            options:{expiresIn:"7d"}
            
        })
        await Token.create({
            token:newrefreshtoken,
            user:payload.id,
            type:"refresh"
        });
        return res.status(200).json({
            message:"Token refreshed successfully",
            success:true,
            data:{
                accessToken:accesstoken,
                refreshToken:newrefreshtoken
            }
        })

        
    }
    if(req.file){
                fs.unlinkSync(req.file.path);
            }
    
            res.status(err.cause || 500)
            .json({message:err.message,
                success:false,
                stack:err.stack
            })
    
        }catch(error){
            res.status(500).json({
                message:"Something went wrong",
                success:false
            })
        }
}