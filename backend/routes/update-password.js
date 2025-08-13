const express = require('express');
const bcrypt = require('bcrypt');
const User = require('../models/User');
const authenticateToken = require('../middleware/auth');
const router = express.Router();

// 3 parameters: '/' means /api/update-password | authenticateToken is middleware that runs before route handler. It checks the user's JWT token and attes their user data to req.user | route handler runs if token is valid. route handler is a function that runs when a specific HTTP request is made to a specific URL path on server
router.post('/', authenticateToken, async (req,res)=> {
// Object destructuring to pull 2 variables from incoming req.body
const {currentPassword, newPassword} = req.body;
try {
    // req.user.id comes from authenticateToken middleware
    const user = await User.findById(req.user.id);
    if(!user){
        return res.status(404).json({message: 'User not found'})
    }

    // Block Google-authenticated users from updating their password
    if(user.googleId && !user.password){
        return res.status(400).json({
            message: ' This account uses Google login. Password cannot be updated here.'
        })
    }
    // bcrypt.compare() internally hashed the input password and safely compares it to saved hash | checks if currentPassword = user.password
    // Will return true or false
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if(!isMatch){
        return res.status(400).json({message: 'Current password is incorrect'})
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    await user.save();
    res.json({message: 'Password updated successfully'})
} catch (error){
     console.error('Error updating password:', error);
     res.status(500).json({message: 'Something went wrong. Please try again later'})
}
})
module.exports = router;
