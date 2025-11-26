import { Router } from "express";
import * as authservice from "./auth.service.js";
import { errorhandler } from "../../utils/error/index.js";
import { isvalid } from "../../middleware/validation.middleware.js";
import { loginschema, registerschema, resetpasswordschema } from "./auth.validation.js";
import { fileupload } from "../../utils/multer/multer.local.js";
import { isAuthenticated } from "../../middleware/auth.middleware.js";

export const authrouter = Router()

authrouter.post("/signup",fileupload().none(),isvalid(registerschema),errorhandler(authservice.register))
authrouter.post("/login",isvalid(loginschema),errorhandler(authservice.login))
authrouter.post("/verify",errorhandler(authservice.verify))
authrouter.post("/resendotp",errorhandler(authservice.resendOtp))
authrouter.patch("/resetpassword",isvalid(resetpasswordschema),isAuthenticated,(authservice.resetpassword))
authrouter.post("/logout",isAuthenticated,authservice.logout)



