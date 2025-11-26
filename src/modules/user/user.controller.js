import { Router } from "express";
import * as userservice from "./user.service.js";
import { fileupload } from "../../utils/multer/multer.local.js";
import { filevalidation } from "../../middleware/file-validation.middleware.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
import {fileupload as fileuploadcloud} from "../../utils/multer/multer.cloud.js"
import {uploadprofilepicturecloud} from "./user.service.js";
export const userrouter = Router()

userrouter.delete("/deleteuser",isAuthenticated,userservice.deleteaccount)
userrouter.post("/uploadprofilepicture",isAuthenticated,fileupload({folder:"profilepicture"}).single("profilepicture"),filevalidation(["image/png","image/jpeg","image/jpg"]),userservice.uploadprofilepicture)
userrouter.post("/uploadprofilecloud",isAuthenticated,fileuploadcloud().single("profilepicture"),userservice.uploadprofilepicturecloud)
userrouter.patch("/updatepassword",isAuthenticated,userservice.updatepasssword)
userrouter.get("/userprofile",isAuthenticated,)