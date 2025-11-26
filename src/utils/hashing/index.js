import bcrypt from "bcrypt";
export const hashpassword = async (password)=>{
    const hash = await bcrypt.hash(password,10);
    return hash;
}
export const comparepassword = async (password,hash)=>{
    const match = await bcrypt.compare(password,hash);
    return match;
}