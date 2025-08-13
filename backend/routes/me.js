const express = require('express');
const router = express.Router();
// Imports middlware which reads the JWT(httpOnly cookie), verifies it, and attaches the user's info to the request. This way, we guarentee only authenticated users can access their profile data
const authenticateToken = require('../middleware/auth');
const Users = require('../models/User');

// Define new GET route at '/' | since router will be mounted on /api/me, the full path will become /api/me
// authenticateToken runs before route handler
// async (req,res) is the actual route handler if token passes check
router.get('/', authenticateToken, async (req,res) => {
try{
    // Use Mongoose to look up logged-in user in the db
    // req.user.id comes from authenticateToken middleware, which decoded the JWT and attached the user's ID
    // .select() is a mongoose query method and tells mongoDB to only give the following, nothing else
    const user = await Users.findById(req.user.id).select('email googleId password');
    // Sends user object from MongoDB to browser as JSON response | Lets frontend see if user has googleID and/or password
    res.json(user);
} catch(err){
    console.error(err);
    res.status(500).json({error: true, message: 'Failed to fetch user info.'})
}
})

module.exports = router;
