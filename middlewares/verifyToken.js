const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

const verifyToken = async(req,res,next)=>{
   try{
        const authHeaders = req.headers.authorization;
        if(!authHeaders || !authHeaders.startsWith("Bearer")){
            return res.status(401).json({message:"No Token Provided.Please login!"})
        }

        const token = authHeaders.split(" ")[1];

        const decode = await jwt.verify(token,process.env.JWT_SECRET_KEY);

        const user = await userModel.findById(decode.id);
        if(!user) return res.status(401).json({message:"User no longer exist!"})
        
        req.user = user;
    
        next();
   }
   catch(e){
    res.status(500).json({message:e.message})
   }
}



module.exports = verifyToken