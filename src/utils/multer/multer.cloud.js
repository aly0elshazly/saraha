import multer from "multer";
 

export function fileupload(
    {allowedtypes=["image/png","image/jpeg","image/jpg"],maxsize = 2*1024*1024 }={}) {
    const storage  = multer.diskStorage({    })

    const fileFilter = (req,file,cb)=>{
        if(allowedtypes.includes(file.mimetype)){
            cb(null,true);
        }else{
            cb(null,false);
        }
    }
    

    return multer({storage,
        fileFilter,
        limits: {
            fileSize: maxsize
        }});
    
}