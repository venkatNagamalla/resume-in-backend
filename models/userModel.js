const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    email:{
        type: String,
        required: true ,
        trim:true
    },
    name:{
        type: String,
        required:true,
        trim:true
    },
    password: {
        type: String,
        required: true,
        trim:true
    },
    createdDate:{
        type: Date,
        default: Date.now()
    }
})

const userModel = mongoose.model("userModel", userSchema);

module.exports = userModel