const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const User = require('../models/User');

// This route is the entry point for when a user clicks the password reset link and submits their new password. The token in the URL verifies the reset request.
router.post('/:token', async (req,res)=> {
// use object destructuring to extract token from request
    const {token} = req.params;
    // extracts password field from json data sent in request body; When client submits the new password in the POST request
    const {password} = req.body;
    console.log('Password reset attempt with token:', token);
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    try{
        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            // "greater than the current time" Finds users whose reset token expiration time is later than right now, so the token is still valid. It filters out any users whose reset token has expired
            resetPasswordExpires: {$gt: Date.now()}
        })
    if(!user){
        return res.status(400).json({message: 'Invalid or expired token'})
    }
    // hashes the new plain text password securely
    // password comes from request body(user's new password) & 10 is the salt rounds
    // await means function waits for hashing to complete before moving on
    const hashedPassword = await bcrypt.hash(password, 10);
    // password field in mongo is updated to new hashed password
    user.password = hashedPassword;

    // after password reset is successful, we clear out the reset token and expires fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    // saves user document back to db
    await user.save();

    console.log('Password reset for:', user.email);
    res.status(200).json({message: 'Password reset successful'})
    } catch(err) {
        // use console.error for error messages
        console.error('Error during password reset:', err);
        res.status(500).json({message: 'Server error during reset'})
    }
})

module.exports = router

/*
const express = require('express');
const crypto = require('crypto');
const bcrypt = require('bcrypt');
const User = require('../models/User');

const router = express.Router();

router.post('/:token', async (req, res) => {
  const resetToken = req.params.token;
  const { password } = req.body;

  // Hash the incoming token to compare with the one in DB
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  try {
    // Look for a user whose reset token matches and hasn't expired
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired token' });
    }

    // Hash the new password before saving
    const hashedPassword = await bcrypt.hash(password, 10);
    user.password = hashedPassword;

    // Clear the token and expiration fields
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({ message: 'Password has been reset successfully' });
  } catch (err) {
    console.error('Error resetting password:', err);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;

*/