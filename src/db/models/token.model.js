import { Schema } from "mongoose"
import { model } from "mongoose";
const schema = new Schema({
    token:({
        token:String,
        user:{
            type:Schema.Types.ObjectId,
            ref:"user"
        },
        type:{
            type:String,
            enum:["access","refresh"],
            default:"access"
        }
    })
    
},
{timestamps:true})

export const Token = model("Token",schema);