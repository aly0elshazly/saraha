import Joi from "joi";
export const isvalid = (schema)=>{

    return(req,res,next)=>{
        let data = {
            ...req.body,
            ...req.params,
            ...req.query
        }
        const {error,value} = schema.validate(data,{abortEarly:false});
        if(error){
            console.log(
                error
            );
            let errmessages = error.details.map((err)=>{
                return err.message;
            })
            errmessages = errmessages.join(",");
            
            throw new Error(errmessages,{cause:400});
        }
        next();
        
    }

}
        