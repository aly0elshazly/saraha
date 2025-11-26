import { Schema } from "mongoose";
import { model } from "mongoose";

const shema = new Schema({
    reciver: {
        type: Schema.Types.ObjectId,

        ref: "user"
    },
    content: {
        type: String,
        minlength:3,
        maxlength:1000,
        required:function(){
            if(this.attachments.length>0){
                return false
            }
            return true
        }  

    },
    attachments:[{
        secure_url:String,
        public_id:String
    }]

},{timestamps:true});

export const Message = model("Message",shema);