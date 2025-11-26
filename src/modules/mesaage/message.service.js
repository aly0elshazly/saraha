import { Message } from "../../db/models/message.model.js";
import cloudinary, { uploadfiles } from "../../utils/cloud/cloudniary.config.js";
export const sendmessage = async(req,res,next)=>{
    const {content} = req.body;
    const{receiver} = req.params;
    const {files} =req;

    // upload files to cloudinary
    const attachments = await uploadfiles({
        files,
        options:{folder:`saraha/users/${receiver}/messages`}
    })
    Message.create({
        content,
        reciver:receiver,
        attachments,
        sender:req.user?._id,

    })
    return res.status(201).json({
        message:"Message sent successfully",
        success:true
    })


}
export const getmessage = async(req,res,next)=>{
    const {id} =req.params;
    const message = await Message.findOne({_id:id,reciver:req.user._id},{},{populate:[{path:"reciver",select:"-password -otp -otpExpire"}]});
    if(!message){
        throw new Error("Message does not exist",{cause:401});
    }
    return res.status(200).json({
        message:"Message fetched successfully",
        success:true,
        data:message
    })
}