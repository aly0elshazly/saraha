import { dbConnect } from "./db/db.connect.js";
import { authrouter, userrouter,messagerouter } from "./modules/index.js";
import cors from "cors";
import { globalerrorhandler } from "./utils/error/index.js";
import { limiter } from "./utils/limit/index.js";
export function bootstrap(app,express) {

    app.use("/auth/verify",limiter);
    app.use(express.json());
    app.use(express.static("uploads"));
    app.use(cors({
        origin:"*"
    }));
    app.use("/auth",authrouter);
    app.use("/user",userrouter);
    app.use("/message",messagerouter);
    app.use(globalerrorhandler);
    dbConnect();




}