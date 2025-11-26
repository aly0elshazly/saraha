import { User } from "../../db/models/user.model.js";
import { verifytoken } from "../../utils/token/index.js";
import cloudinary, { deletefolder, uploadfile } from "../../utils/cloud/cloudniary.config.js";
import { hashpassword } from "../../utils/hashing/index.js";
import { comparepassword } from "../../utils/hashing/index.js";
import { Token } from "../../db/models/token.model.js";
export const deleteaccount =async (req,res,next)=>{
    await User.updateOne({id:req.user._id},{deletedAt:Date.now(),credintialUpdatedAt:Date.now()});
    await Token.deleteMany({user:req.user._id});

   

    return res.status(200).json({
        message:"User deleted successfully",
        success:true
    })       
   
}
export const uploadprofilepicture = async(req,res,next)=>{
    const token  = req.headers.authorization;
    const {id} = verifytoken(token);
    const user = await User.findByIdAndUpdate(id,{profilepicture:req.file.path},{new:true});
    if(!user){
        throw new Error("User does not exist",{cause:401});
    }
    return res.status(200).json({
        message:"Profile picture uploaded successfully",
        success:true
    })

    
}

export const uploadprofilepicturecloud = async(req,res,next)=>{
    const user = req.user;
    const file = req.file;
    if(user.profilepicture.public_id){
        await cloudinary.uploader.destroy(user.profilepicture.public_id);
    }
    const {secure_url,public_id} = await uploadfile({
        path:file.path,
        options:{folder:`saraha/users/${user._id}`}
    })
   await User.findByIdAndUpdate(user._id,{profilepicture:{secure_url,public_id}},{new:true})
   return res.status(200).json({
       message:"Profile picture uploaded successfully",
       success:true,
       data :{
           secure_url,
           public_id
       }
   })

}

export const updatepasssword =async(req,res,next)=>{
    const {oldpassword,newpassword,confirmnewpassword} = req.body;
    const user = req.user;
    const match = await comparepassword(oldpassword,user.password);
    
    
    if(!match){
        throw new Error("invalid credentials",{cause:401});
    }
    if(newpassword != confirmnewpassword){
        throw new Error("password does not match",{cause:401});
    }
    if(newpassword == oldpassword){
        throw new Error("new password cannot be same as old password",{cause:401});
    }

    user.password = await hashpassword(newpassword);
    user.credintialUpdatedAt = Date.now();
    
    await user.save();
    return res.status(200).json({
        message:"Password updated successfully",
        success:true
    })


}

export const getprofile = async(req,res,next)=>{
        const user = await findOne({_id:req.user._id},{},{populate:"messages"});
        return res.status(200).json({
            message:"Profile fetched successfully",
            success:true,
            data:user
        })
}