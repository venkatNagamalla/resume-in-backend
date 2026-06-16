const express = require("express");
const router = express.Router()
const userModel = require("../models/userModel")
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const verifyToken = require("../middlewares/verifyToken");

// register 
router.post("/register", async(req,res)=>{
    try{
        const {email,name,password} = req.body;
        const user = await userModel.findOne({email});
        
        if(user){
           return res.status(400).json({message: "User already exist! please login."});
        }

        const hashedPassword = await bcrypt.hash(password,10);
        await userModel.create({email,name,password:hashedPassword})
        res.status(200).json({message: "User registered successfully!"});

    }
    catch(e){
        res.status(500).json({message:e.message});
    }
})


// login
router.post("/login", async(req,res)=>{
    try{
        const {email,name,password} = req.body;
        const user = await userModel.findOne({email});

        if(!user){
            return res.status(400).json({message: "User not found!"})
        }
        
        const isUser = await bcrypt.compare(password,user.password);
        
        if(!isUser){
            return res.status(400).json({message: "Incorrect Password"});
        }
        
        const token = jwt.sign(
            {id: user._id},
            process.env.JWT_SECRET_KEY
        )

        res.status(200).json({token})
    }
    catch(e){
        res.status(500).json({message:e.message});
    }
})


// get user profile
router.get("/profile",verifyToken, async(req,res)=>{
    try{
        const userId = req.user._id
        const users = await userModel.findOne(userId);
        res.status(200).json(users);
    }
    catch(e){
        res.status(500).json({message:e.message})
    }
})

module.exports = router