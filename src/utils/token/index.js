import jwt from "jsonwebtoken";

const secretAli = process.env.JWT_SECRET;

export const verifytoken = (token,secret=secretAli)=>{
    if(!token){
        throw new Error("Token not found",{cause:401});
    }
    return  jwt.verify(token,secret);
}
export const generatetokens =({
    payload,
    secret=secretAli,
    options={expiresIn:"1d"}
}) => {return jwt.sign(payload,secret,options)}
