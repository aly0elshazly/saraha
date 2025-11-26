import jwt from "jsonwebtoken";
import { User } from "../../db/models/user.model.js";
import { sendmail } from "../../utils/email/index.js";
import { genrateotp } from "../../utils/otp/index.js";
import { OAuth2Client } from "google-auth-library";
import { comparepassword, hashpassword } from "../../utils/hashing/index.js";
import { Token } from "../../db/models/token.model.js";
import { generatetokens } from "../../utils/token/index.js";


export const register = async(req,res,next)=>{
        const {fullname,email,password,repassword,phonenumber,dob} = req.body;
        
        const userexist = await User.findOne({
            $or:[
                {$and:[
                    {email:{$exists:true}},
                    {email:{$ne:null}},
                    {email:email}

                  ]
                },
                {$and:[
                    {phonenumber:{$exists:true}},
                    {phonenumber:{$ne:null}},
                    {phonenumber:phonenumber}
                    ]
                }
                
            ]});
        if(userexist){
            throw new Error("User already exist",{cause:409});

            
        }
        const user = new User({
            fullname,
            email,
            password:await hashpassword(password),
            phonenumber,
            dob
        })
        const {otp,otpexpires} = genrateotp();
        user.otp = otp;
        user.otpExpire = otpexpires
        if(user.email){
        await   sendmail({
            to:user.email,
            subject:"verify your account",
            text:`<p>your otp to verify account is ${otp} </p>`
        
        });
        }
        await user.save();
        return res.status(201).json({
            message:"User created successfully",
            success:true
        })  
    }

        

        

        

export const verify = async(req,res,next)=>{
    
        const{otp,email} = req.body;
        const userexist = await User.findOne({email});
        if(!userexist){
            throw new Error("User does not exist",{cause:401});
        }
        if(userexist.otpblockeduntil.getTime() > Date.now()){
            const remainigtime = Math.ceil((userexist.otpblockeduntil - Date.now()) / 1000);
            throw new Error(`Too many attempts try after ${remainigtime} minutes`,{cause:401});
        }
        if(userexist.otpblockeduntil.getTime() <= Date.now()){
            userexist.otpblockeduntil = undefined;
            userexist.verifyattempts = 0;
            await userexist.save();
        }
        if(userexist.otp != otp){
            const failedattempts = userexist.verifyattempts + 1;
            await User.findOneAndUpdate({email},{verifyattempts:failedattempts});
            if(failedattempts > 5){
                await User.findOneAndUpdate({email},{otpblockeduntil:Date.now() + 5*60*1000});
                throw new Error("Too many attempts try after 5 minutes",{cause:401});
            }
            throw new Error("invalid otp",{cause:401});
            
        }
        if(userexist.otpExpire < Date.now()){
            
            throw new Error("otp expired",{cause:401});
        }

        userexist.isverified = true;
        userexist.otp = undefined;
        userexist.otpExpire = undefined;
        await userexist.save();
        return res.status(200).json({
            message:"User verified successfully",
            success:true
        })
        
    
}
export const resendOtp = async(req,res,next)=>{
    
        const {email} = req.body;
        const {otp,otpexpires} = genrateotp();
        const userexist = await User.findOneAndUpdate({email},{otp:otp,otpExpire:otpexpires},{new:true});
        if(!userexist){
            throw new Error("User does not exist",{cause:401});
        }
        
        if(userexist.otpblockeduntil.getTime() > Date.now()){
            const remainigtime = Math.ceil((userexist.otpblockeduntil - Date.now()) / 1000);
            throw new Error(`Too many attempts try after ${remainigtime} minutes`,{cause:401});
        }
        if(userexist.otpblockeduntil.getTime() <= Date.now()){
            userexist.otpblockeduntil = undefined;
            userexist.verifyattempts = 0;
            await userexist.save();
        }
        await sendmail({
            to:email,
            subject:"resend otp",
            text:`<p>your otp to verify account is ${otp} </p>`,
            html:`<p>your new otp to verify account is ${otp} </p>`
        })
        
        
        return res.status(200).json({
            message:"Otp sent successfully",
            success:true
        })
        
    
}
export const googlelogin = async(req,res,next)=>{
    
        const {idToken} = req.body;
        const client = new OAuth2Client(
            ""
        );
        const ticket = await client.verifyIdToken({idToken})
        const payload = ticket.getPayload();
        let userexist = await User.findOne({email:payload.email});
        if(!userexist){
            userexist = await User.create({
                fullname:payload.name,
                email:payload.email,
                phonenumber:payload.sub,
                isverified:true,
                useragent:"google"
            }); 

        }
        const token = jwt.sign({
            id:userexist._id,
            name:userexist.fullname,
        },
            "asfsegvewfaefaf",
            {
                expiresIn:"1d"
            }
        )
        return res.status(200).json({
            message:"User logged in successfully",
            success:true,
            data:{token}
        })

        
    
}

export const login = async(req,res,next)=>{
    
        const {email,phonenumber,password} = req.body;
        const user = await User.findOne({
            $or:[
                {$and:[
                    {email:{$exists:true}},
                    {email:{$ne:null}},
                    {email:email}

                  ]
                },
                {$and:[
                    {phonenumber:{$exists:true}},
                    {phonenumber:{$ne:null}},
                    {phonenumber:phonenumber}
                    ]
                }
                
            ]
        })
        if(!user){
            throw new Error("User does not exist",{cause:401});
        }
        const match = await comparepassword(password,user.password);
        if(!match){
            throw new Error("invalid credentials",{cause:401});
            
        }
        if(!user.isverified){
            throw new Error("User is not verified",{cause:401});
        }
        const accesstoken = generatetokens({
            payload:{
                id:user._id,
            },
            options:{expiresIn:"10m"}
        })
        const refreshtoken = generatetokens({
            payload:{
                id:user._id,
            },
            options:{expiresIn:"7d"}
        })
        await Token.create({token:refreshtoken,user:user._id});

        
        return res.status(200).json({
            message:"User logged in successfully",
            success:true,
            data:{accesstoken,refreshtoken}
        })

        
    
}

export const resetpassword = async(req,res,next)=>{
    const {email ,otp ,newpassword,repassowrd} = req.body;
    const userexist = await User.findOne({email})
    if(!userexist){
        throw new Error("User does not exist",{cause:401});
    }
    if(userexist.otp != otp){
        throw new Error("invalid otp",{cause:401});
    }
    if(userexist.otpExpire < Date.now()){
        throw new Error("otp expired",{cause:401});
    }
    userexist.password = await hashpassword(newpassword);
    userexist.credintialUpdatedAt = Date.now();
    userexist.otp = undefined;
    userexist.otpExpire = undefined;    
    // delete all blocked tokens
    await Token.deleteMany({user:userexist._id,type:"refresh"});  
    await userexist.save();

    
    return res.status(200).json({
        message:"Password reset successfully",
        success:true
    })
}

export const logout = async (req,res,next)=>{
    const token = req.headers.authorization;
    await Token.create({token,user:req.user._id});
    return res.status(200).json({
        message:"User logged out successfully",
        success:true
    })


}
