require("dotenv").config();

const dns = require("dns");
dns.setDefaultResultOrder("ipv4first");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const app = express();

const authRoute = require("./routes/authRoute")
const resumeRoute = require("./routes/resumeRoute");

app.use(cors());
app.use(express.json())
app.use("/auth", authRoute);
app.use("/resume", resumeRoute);

mongoose.connect(process.env.MONGODB_URI)
.then(()=>{
    console.log("Database connected..");
    app.listen(process.env.PORT,()=>{
        console.log(`Server starting at port: ${process.env.PORT}`)
    })
})
.catch((e)=>{
    console.log(e.message)
})