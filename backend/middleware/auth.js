const jwt = require('jsonwebtoken');
const dotenv = require('dotenv');
dotenv.config();

const secret = process.env.JWT_SECRET;

// middleware express function
// req incoming request object from client | res response object to send data back to client | next a function that passes control to the next middleware or route handler
const authenticateToken = (req, res, next) => {
    // req.cookies.token comes from server.js login route res.cookie()
    // to work, you must have middleware like cookieparser
  const token = req.cookies.token; // ✅ get token from cookie
  console.log('✅ Token from cookie:', token);

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized - No token' });
  }

  try {
    // jwt.verify is used to check and decode a JWT token | returns payload like userID, email etc.
    const decoded = jwt.verify(token, secret);
    // attaches decoded user data from token to the request object | this is how api/protected route know who request belongs to in server.js
    req.user = decoded;
    // tells Express token is valid and user info has been added to req.user, now move to next function in route
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Forbidden - Invalid token' });
  }
};

module.exports = authenticateToken;
