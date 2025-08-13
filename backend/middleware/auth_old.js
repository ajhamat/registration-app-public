// This file will run on the server, not in the browser. Its job is to protect server routes by checking the token from the client.
// Import library | Need to verify the token sent from client
const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
// .config() method loads all defined variable into process.env
dotenv.config();

const secret = process.env.JWT_SECRET;


// Middleware function... runs before final route handler, so this is where we check the token before allowing access
// Function comes from Express... We don't require Express because we're simply exporting the function. Express with call this later
const authenticateToken = (req,res,next) => {
// Looks at HTTP headers sent from client fetch code and tries to find Authorization header eg. Authorization: Bearer <token>. We use [] notation to access and not . notation because it allows you to safely reference it as a string
const authHeader = req.headers['authorization']
// Splits "Bearer <token>" by the space and extracts only the token part, so we can isolate the token itself. The "Bearer" keyword is just a naming convention.
// Syntax explanation: 'authHeader &&' only proceed if authHeader exists; if it does then proceed to 'authHeader.split(' ')[1]', which is JS string method to split a string into an array based on delimiter, which in this case is ' '. Then [1] is the index of the array and returns the second value
const token = authHeader && authHeader.split(' ')[1];
// Check if token exists. If not, stop the request
if (!token) return res.status(401).json({message: 'Token not found'})
// jwt.verify is method from npm library
// token is token extracted from client
// secret comes from server.js: const secret = process.env.JWT_SECRET; which comes from .env file
// (err,user) is 3rd parameter which is a callback function. Occurs AFTER JWT tries to verify token
jwt.verify(token, secret, (err, user) => {
// err is automatically passed by .verify();
    if (err) return res.status(403).json({message: 'Invalid Token'});
// users is payload from server.js jwt.sign function
// adds user to the request object for Express. This lets future middleware or route handlers access decoded user info from the token.
// Decoded user from JWT: { id: 'abc123', email: 'user@example.com', iat: 1715539010, exp: 1715542610 }
// req.user is now: { id: 'abc123', email: 'user@example.com', iat: 1715539010, exp: 1715542610 }
    req.user = user;
// next() is express middleware function.
// “I'm done with my part. Please move on to the next middleware or route handler.”
// without next(), /api/protected would never run in server.js
    next();
})
}

module.exports = authenticateToken;