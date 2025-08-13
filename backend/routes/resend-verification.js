const express = require('express');
// needed to generate a secure new email verification token
const crypto = require('crypto');
const router = express.Router();
// Import User model so we can find the user by email and update verification token
const Users = require('../models/User')
const nodemailer = require('nodemailer');
// The '/' POST requests to the root of the router module. Then, we mount the router in server.js
// Analogy: Inside this file, it lives at /, in server.js: "Put this file's / at api/resend-verification"
router.post('/', async (req,res) =>{ 
    // Extract email from request body, which frontend sends when user selects "Resend verification link"
    // same as const email = req.body.email;
const {email} = req.body;
if(!email){
    return res.status(400).json({error: true, message: 'Email is required.'})
}
// Use Mongoose to search Users collection for a document with matching email
const user = await Users.findOne({email});

if(!user){
    return res.status(404).json({error: true, message: 'User not found.'})
}

if(user.isVerified){
    return res.status(400).json({error: true, message: 'Account is already verified.'})
}

const rawToken = crypto.randomBytes(32).toString('hex');
// Hash rawToken before storing it in database
const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
user.emailToken = hashedToken;
user.emailTokenExpires = Date.now() + 3600000
// Save updates user record to MongoDB
// validateBeforeSave is an option we can pass into .save() | It tells Mongoose: "Should we run all schema validators like required password before saving? No."
await user.save({validateBeforeSave: false})
// When user clicks verification link, the frontend captures the token from the URL and sends it in a request to backend
const verificationURL = `http://localhost:5000/verify-email.html?token=${rawToken}`;

const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
})

  await transporter.sendMail({
    from: `"Verify your email" <${process.env.EMAIL_USER}>`,
    to: user.email,
    subject: 'Resend: Verify your email',
    html: `
      <h2>Verify Your Email</h2>
      <p>Click the link below to verify your account:</p>
      <a href="${verificationURL}">Verify Email</a>
      <p>This link will expire in 1 hour.</p>
    `
  });

  return res.status(200).json({ message: 'Verification email resent successfully.' });
})

module.exports = router;
