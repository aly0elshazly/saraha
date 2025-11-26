import e from "express";
import { model } from "mongoose";
import { Schema } from "mongoose";

const schema = new Schema({
    firstname:{
        type:String,
        trim:true,
        lowerCase:true,
        required:true   
    },
    lastname:{
        type:String,
        trim:true,
        lowerCase:true,
        required:true
    },
    email:{
        type:String,
        required:function(){
            if(this.phonenumber){
                return false
            }
            return true
        },
        lowerCase:true,
        trim:true

    },
    password:{
        type:String,
        required:function(){
            return this.useragent !== "google"
        }
    },
    phonenumber :{
        type:String,
        required:function(){
            if(this.email){
                return false
                
            }
            return true
        },
    },
    isverified:{
        type:Boolean,
        default:false
    },
    dob:{
        type:Date,
        required:true
    },
    otp:{
        type:Number
    },
    otpExpire:{
        type:Date,
    },
    useragent:{
        type:String,
        enum:["local","google"],
        default:"local"

    },
    // cloud
    profilepicture:{
        secure_url:String,
        public_id:String
    },
    otpblockeduntil:{
        type:Date 
    },
    verifyattempts:{
        type:Number,
        default:0
    },
    credintialUpdatedAt:{
        type:Date,
        default:Date.now()
    },
    deletedAt:{
        type:Date
    },


},
{
    timestamps:true,
    toObject:{virtuals:true},
    toJSON:{virtuals:true}

})
schema.virtual("fullname").get(function(){
    return `${this.firstname} ${this.lastname}`
})

schema.virtual("fullname").set(function(fullname){
    const [firstname,lastname] = fullname.split(" ")
    this.firstname = firstname
    this.lastname = lastname
})
schema.virtual("age").get(function(){
    return new Date().getFullYear() - new Date(this.dob).getFullYear()  
})
schema.virtual("messages",{
    ref:"Message",
    localField:"_id",
    foreignField:"reciver"
})
export const User = model("user", schema);