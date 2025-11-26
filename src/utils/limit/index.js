import rateLimit from "express-rate-limit";

export const limiter = rateLimit({
    windowMs:5 * 60 * 1000, 
    limit:5,
    message:{message:"Too many requests from this IP, please try again after 5 minutes"},
    
})
