const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');


// Method to generate Jwt token

const generateAccessToken = (user) => {

    return jwt.sign({
        id:user._id,
    },
    process.env.JWT_ACCESS_SECRET,
    {expiresIn:'1h'});
}

// Method to generate Refresh Token

const generateRefreshToken = (user) => {

    return jwt.sign({
        id:user._id,
    },
    process.env.JWT_REFRESH_SECRET,
    {expiresIn:'7d'})
}

// Register Controller

exports.register = async (req,res) =>{
    try {
        const {username,email,password}= req.body;
        const existingUser = await User.findOne({username});
        
        // checking if username already exists
        if(existingUser){
            return res.status(400).json({
                success:false,
                message:"Username already exists"
            })
        }
        // hashing the password
        const hashedPassword = await bcrypt.hash(password,10);
        const newUser = new User({
            username,
            email,
            password:hashedPassword
        });
        await newUser.save();
        res.status(201).json({
            success:true,
            message:"User registered successfully"
        });
    }
    catch(err){
        res.status(500).json({
            message:"Internal Server Error"
        })
    }
};


// Login Controller

exports.login = async (req,res) => {
    try{
        const {email,password} = req.body;
        const user = await User.findOne({email:email});
        
        // Checking if user exists
        if(!user){
            return res.status(400).json({error:"User not found"})
        }
        const isPasswordValid = await bcrypt.compare(password,user.password);
        
        // Checking the password
        if(!isPasswordValid){
            return res.status(400).json({error:"Invalid Credentials"});
        }

        // Generating Jwt token
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);

        user.refreshToken = refreshToken;
        await user.save();
        res.status(200).json({
            message:"Login Successful",
            accessToken,
            refreshToken
        })
    }
    catch(err)
    {
        res.status(500).json({
            error:"Login failed"
        })
    }
};

exports.refreshToken = async (req,res) => {
    try {
        const {refreshToken} = req.body;

        // validating the refresh token
        if(!refreshToken){
            return res.status(400).json({
                error:"Refresh Token is Missing"
            })
        }
        const user = await User.findOne({refreshToken:refreshToken});
        
        // checking if user with refresh token exists
        if(!user){
            return res.status(400).json({
                error:"Invalid Refresh Token"
            })
        }

        // verifying the refresh token
        jwt.verify(refreshToken,process.env.JWT_REFRESH_SECRET,(err)=>{
            if(err){
                return res.status(400).json({
                    error:"Invalid Refresh Token"
                })
            }
        })
        
        // generating new access token
        const newAccessToken = generateAccessToken(user);
        res.status(200).json({
            accessToken:newAccessToken
        })
    }
    catch(err){
        res.status(500).json({
            error:"Refresh Token failed"
        })
    }
};

// Logout Controller

exports.logout = async (req,res) =>{
    try{
        const {refreshToken} = req.body;

        // finding the user with refresh token and deleting it
        const user = await User.findOneAndUpdate({refreshToken:refreshToken},{refreshToken:""});
        res.status(200).json({
            message:"Logged out successfully"
        })
    }
    catch(err){
        res.status(500).json({
            error:"Logout Failed"
        })
    }
};

