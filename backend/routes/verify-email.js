const express = require('express');
const router = express.Router();
const crypto = require('crypto')
const User = require('../models/User');
require('dotenv').config();

// route that runs when someone clicks the verification link in their email, browser sends a GET request
router.get('/', async (req,res) => {
    // the email we send to the user contains the token... this line grabs it from the URL so we can decode and verify it
    // req is HTTP request object which gives access to things like URL, query params, headers, request body,
    // req.query is an object automatically created by express containing all key-value pairs after the ? in the URL
const token = req.query.token;
if (!token){
    return res.status(400).send('Verification token is missing')
}
try{
    // hashing raw token from email link
    // in sign-up flow, we store hashed version of token to MongoDB, we sent the raw token to the user, once user clicks that link, we hash the token again to compare it to whats in mongoDB
   const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
     console.log("Hashed Token:", hashedToken);
//    Query MongoDB users collections to find a user that matches 2 conditions: email token and token must not be expired
   const user = await User.findOne({
    emailToken: hashedToken,
    // $gt stands for greater than, so we're saying: "Only find users where the expiration time is later than right now"
    emailTokenExpires: {$gt: Date.now()}
   })
   if(!user){
    return res.status(400).send('Invalid or expired token.')
   }
   user.isVerified = true;
   user.emailToken = undefined;
   user.emailTokenExpires = undefined;
   await user.save();
   return res.send('Email verified successfully');
}
catch(err){
    console.error('Email Verification error:', err);
        return res.status(500).send('Internal server error.');
}
})

module.exports = router;
