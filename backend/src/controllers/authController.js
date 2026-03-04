const User = require("../models/User")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const BlacklistToken = require("../models/BlacklistToken")

// REGISTER
async function registerUser(req,res){

    try{

        const {name,email,password} = req.body

        const userExists = await User.findOne({email})

        if(userExists){
            return res.status(400).json({message:"User already exists"})
        }

        const user = await User.create({
            name,
            email,
            password
        })

        const token = jwt.sign(
            {id:user._id},
            process.env.JWT_SECRET,
            {expiresIn:"7d"}
        )

        res.status(201).json({
            id:user._id,
            name:user.name,
            email:user.email,
            token
        })

    }catch(error){

        res.status(500).json({message:error.message})

    }

}



// LOGIN
async function loginUser(req,res){

    try{

        const {email,password} = req.body

        const user = await User.findOne({email})

        if(user && await user.matchPassword(password)){

            const token = jwt.sign(
                {id:user._id},
                process.env.JWT_SECRET,
                {expiresIn:"7d"}
            )

            res.json({
                id:user._id,
                name:user.name,
                email:user.email,
                token
            })

        }else{

            res.status(401).json({message:"Invalid credentials"})

        }

    }catch(error){

        res.status(500).json({message:error.message})

    }

}

async function logoutUser(req,res){

try{

 const token = req.cookies.token

 if(!token){
    return res.status(400).json({message:"No token provided"})
 }

 await BlacklistToken.create({
    token
 })

 res.clearCookie("token")

 res.json({
    message:"Logged out successfully"
 })

}catch(error){

    res.status(500).json({message:error.message})

}

}


module.exports = {
    registerUser,
    loginUser,
    logoutUser
}