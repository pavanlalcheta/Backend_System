const express = require('express');
const { register,login,refreshToken,logout } = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

// Register Route
router.post('/register',register);

// Login Route
router.post("/login",login);

// Refresh token Route
router.post('/refresh',refreshToken);

// Logout Route
router.post('/logout',logout);

// Protected Route Demo
router.get('/profile',verifyToken,(req,res)=>{
    res.status(200).json({
        message:"Welcome User",
        user:req.user
    })
})

module.exports = router;