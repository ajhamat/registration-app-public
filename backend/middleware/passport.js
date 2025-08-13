const passport = require('passport');
// Import specific passport strategy, which is a module that knows how to communicate to login provider
// .Strategy is a class exported by the passport-google-oauth20 package
// in JS, a class defines how the object should look and behave
const GoogleStrategy = require('passport-google-oauth20').Strategy;
// Import Users model, so when user logs in with Google, we check if a user with this Google ID already exists
// If yes, log them in | If no, create a new record for them in the db
const Users = require('../models/User');

// Tells passport the new authentication method(strategy)
// new GoogleStrategy({...},callback) creates a new instance of GoogleAuth2.0 strategy class
// {...} is filled with google credentials and settings
// callback runs after Google responds
passport.use(new GoogleStrategy({
clientID: process.env.GOOGLE_CLIENT_ID,
clientSecret: process.env.GOOGLE_CLIENT_SECRET,
// Tells Google, after user logs in and approves permission, send them back to this exact URL
callbackURL: process.env.GOOGLE_CALLBACK_URL
},
// callback function: When Google responds, passport calls this function with some arguments
// accessToken(not used): token from Google that you can use to access Google APIs like Gmail,Drive
// refreshToken(not used): since we're onlu logging-in): Lets you get a new access token if the old one expires
// profile(important): contains user's Google account info like id, email, name, etc.
// done: callback function provided by Passport; its shown as parameter(variable that holds a function)
// passport is saying: Here's a function to call when finished 
// Must call done(error,user) at the end
// done(null,user) is success, pass the user object to Passport
// done(err,null) is login failed
// Summary: Google gives the profile, we decide if it maps to an existing user or need to create one, then hand the final user back to passport via Done
async (accessToken, refreshToken, profile, done) => {
try {
    // Mongoose syntax
    // Search users collection for a document where googleId: matches profile's unique ID
    // googleId is field in User collection
    let user = await Users.findOne({googleId: profile.id})
    // means person is logging in with Google for very first time with the web app, so we create a new user record in our DB
    if (!user){
        // new Users(...) creates new instance of the Mongoose User model, building it from memory
        user = new Users({
            googleId: profile.id,
            // email is email field in User schema
            // profile.emails[0].value is array that comes from Google profile object
            email: profile.emails[0].value,
            name: profile.displayName,
            isVerified: true
        });
        // Tells Mongoose to take new user object and insert it into MongoDB
        // user variable is a Mongoose document linked to Users model in mongoDB, so it comes with special methods like .save()
        await user.save()
    }
    // Calling done tells Passport we've finished our Google login process
    // done(null, user) doesn’t return a value, it passes the user to Passport, which makes it available as req.user in callback route.
    // null is no error | user is Mongoose document we found or created
    // *Attaches it to the request object (req) as req.user*
    return done(null, user);
} catch(err){
    return done(err,null)
}
}
)
)

module.exports = passport;
