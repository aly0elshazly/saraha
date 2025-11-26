import { Router } from "express";
import { fileupload as fileuploadcloud } from "../../utils/multer/multer.cloud.js";
import { isvalid } from "../../middleware/validation.middleware.js";
import { messageschema } from "./message.validation.js";
import { getmessage, sendmessage } from "./message.service.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";
export const messagerouter = Router()

messagerouter.post("/:receiver",fileuploadcloud().array("attachments",2),isvalid(messageschema),sendmessage)
messagerouter.post("/:receiver/sender",isAuthenticated,fileuploadcloud().array("attachments",2),isvalid(messageschema),sendmessage)
messagerouter.get("/:id",isAuthenticated,getmessage)



