import multer from "multer";
import { nanoid } from "nanoid";
import fs from "fs";

export function fileupload(
    {folder,
    allowedtypes=["image/png","image/jpeg","image/jpg"]}={}) {
    const storage  = multer.diskStorage({
        destination:(req,file,cb)=>{
            let dest = `uploads/${req.user.id}/${folder}`;
            if(!fs.existsSync(dest)){
                fs.mkdirSync(dest,{recursive:true});
            }
            cb(null,dest);
        },
        filename:(req,file,cb)=>{
            console.log({file});
            cb(null,nanoid(5)+"_"+file.originalname)
            
            
        }
    })
    const fileFilter = (req,file,cb)=>{
        if(allowedtypes.includes(file.mimetype)){
            cb(null,true);
        }else{
            cb(null,false);
        }
    }
    return multer({storage,fileFilter});
    
}