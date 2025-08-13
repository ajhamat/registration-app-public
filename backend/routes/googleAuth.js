const express = require('express');
const router = express.Router();
// Import passport instance with Google strategy | allows us to call passport.authenticate
const passport = require('../middleware/passport');
// Creat JSON Web TOken after Google successfully authenticates user
const jwt = require('jsonwebtoken');
// In Express, router.get(path, middleware/handler)
router.get('/google',
    // passport.authenticate method on passport object, which comes from Passport library in passport.js file and begins Google login process
    // 'google' in .authenticate comes from passport-google-oauth20 package, which registers itself with the name 'google' by default. It tells Passport to use Google Strategy from passport.js,
    // scope: ['profile', 'email'] tells Google our app wants to access user's basic information
    passport.authenticate('google', {scope: ['profile', 'email'], session: false})
);

// Tells server what to do when redirect happens
// matches callback URL set is passport.js, which is in the .env
router.get('/google/callback',
// if something goes wrong, Passport redirects them to login page
// failureRedirect is an option from Passport | passport.authenticate(strategy, options)
    passport.authenticate('google', {failureRedirect: '/login.html', session: false}),
// At this point, Google login worked, user object is in req.user, now do this...
    async(req,res) => {
try{
    // jwt.sign creates json web token, which is like a digital ID card for the user
    //  this line is generating the JWT we’ll use to identify the Google‑logged‑in user in the app
    const token = jwt.sign(
        // information to encode in the token
        {id: req.user._id, email: req.user.email},
        // secret key from env file. Used to sign the token, so it cannot be forged
        process.env.JWT_SECRET,
        // sets token expiry to 30 days
        {expiresIn: '30d'}
    );

    // comes from cookie-parser library and Express
    // Use Express's response object to set a cookie in user's browser
    // cookie name is "token" | cookie value is token from JWT
    res.cookie("token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: "Strict",
        maxAge: 30 * 24 * 60 * 60 * 1000
    });

    // Express method tells browser to stop and load this new page
    res.redirect('/dashboard.html')
} catch(err){
    console.error("Google callback error:", err);
    res.redirect('/login.html?error=googleauth')
}
    }
)

module.exports = router;































