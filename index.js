import express from "express";
import { bootstrap } from "./src/app.controller.js";
import schedule from "node-schedule";
import { User } from "./src/db/models/user.model.js";
import { deletefolder } from "./src/utils/cloud/cloudniary.config.js";
import { Message } from "./src/db/models/message.model.js";

schedule.scheduleJob("1 2 3 * * *", async() => {
    const users = await User.find({
        deletedAt: {$lte: Date.now()-3*30*24*60*60*1000},

    })
    for (const user of users) {
        if(user.profilepicture.public_id){
            await deletefolder(`saraha/users/${user._id}`);
        }

        
    }
    await User.deleteMany({
        deletedAt: {$lte: Date.now()-3*30*24*60*60*1000},
    })
    await Message.deleteMany({
        reciver : {$in : users.map(user => user._id)},
    })
})
const app = express();
const port = process.env.PORT;
bootstrap(app, express);  
app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
})