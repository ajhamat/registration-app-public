const express = require('express');
// mini-router instance... helps organize route logic into separate files instead of writing it all in server.js
const router = express.Router();
// crypto is a built-in Node.js module for doing cryptographic operations.
const crypto = require('crypto');
const User = require('../models/User');
// node library to send emails
const nodemailer = require('nodemailer');




// Function only runs when post request is made to /forgot-password endpoint
router.post('/', async (req, res) => {
// {email} is object destructuring, so it only grabs the email value from json object instead of the whole object itself
    const {email} = req.body;
    console.log('Forgot password request received for email:', email)
// calling the User model from your Mongoose schema. await makes sure we wait for result before moving forward
const user = await User.findOne({email});
if (!user){
    return res.status(404).json({message: 'User not found'})
}
// temporary access pass: If you have this token, you can change your password — but only within the next hour.
// crypto.randomBytes(32) generates 32 random bytes of data, not characters
// toString('hex') concerts those bytes of data into string format that's safe for URLs; otherwise it would look like gibberish and could break URLs & email
// When user selects forgot password, backend will generate this secure token and send link to reset password like http://localhost:3000/reset-password/<token>
const resetToken = crypto.randomBytes(32).toString('hex');
console.log('token:',resetToken);

// Why hash the resetToken before saving? Because we treat tokens like passwords when it comes to safety
// crypto.createHash('sha256') creates a hasing function using sha-256 algorithm; a securute one-way function used in Bitcoin,SSL, and passwords
// .update(resetToken) give the raw token we emailed to the user to the hasing function
// converts hashed binary to readable hex string
const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');
console.log('Hashed token to store in DB:', hashedToken)

// store hashed reset token on user document in MongoDB
user.resetPasswordToken = hashedToken;
// set expiration time to 1-hour in future(milliseconds)
user.resetPasswordExpires = Date.now() + 3600000;
// saves updated user document to database with new toke and expiration
await user.save();
console.log('User updated with reset token and expirtation');

// Create link that user will create to reset their password
const resetURL = `http://localhost:5000/reset-password/${resetToken}`;


// function creates an email-sending engine
// user and pass must be named exactly
// user and pass are where the reset password emails are coming FROM
const transporter = nodemailer.createTransport({
  service: 'Gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// JS object
// Keys must be named exactly
const mailOptions = {
  to: user.email,
  from: process.env.EMAIL_USER,
  subject: 'Password Reset Request',
  html: `
  <p>You requested a password reset </p>  
  <p>Click the link below to reset your password</p>
  <a href="${resetURL}">${resetURL}</a>
  <p>This link will expire in 1 hour.</p>  
  `,
}

try{
await transporter.sendMail(mailOptions);
console.log('Reset password email sent to :', user.email);
res.status(200).json({message: 'Reset email sent successfully'})
} catch (err){
  console.log('Error sending email:', err);
  res.status(500).json({message: 'Failed to send reset email'})
}
});

module.exports = router;
