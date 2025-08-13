// Start: npx nodemon server.js, mongod --dbpath ./mongo-data
// Import Libraries
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv').config();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const path = require('path');
const sanitizeInput = require('./middleware/sanitizeInput')
const xssClean = require('./middleware/xssClean');
const helmetMiddleware = require('./middleware/helmetConfig');




// parses Cookie header from HTTP requests | tuns it into readable JSObject req.cookies 
// middleware for express that lets server read cookies sent by browser. Without it, express cannot understand cookies in incoming requests
const cookieParser = require('cookie-parser');
// Import Users model
const Users = require('./models/User.js');
// Import auth.js
const authenticateToken = require('./middleware/auth');
const { generalLimiter, authLimiter } = require('./middleware/rateLimiter');

const forgotPasswordRouter = require('./routes/forgot-password');
const resetPasswordRouter = require('./routes/reset-password');
const updatePasswordRouter = require('./routes/update-password');
const logoutRouter = require('./routes/logout');
const verifyEmailRouter = require('./routes/verify-email');
const resendVerificationRouter = require('./routes/resend-verification');
const googleAuthRouter = require('./routes/googleAuth');
const meRouter = require('./routes/me');






// Set-up basic express app
const app = express();
app.use(cookieParser());

// cross-origin resource sharing: allows server to control which origins can access their resources
app.use(cors({
  origin: ['http://localhost:5500'],
  credentials: true
}));


// Needed in order to for Express to parse JSON from customer to JS object. Otherwise, req.body = undefined
app.use(express.json());
// Middleware to sanitize inputs
app.use(sanitizeInput);
// apply rate-limiter to all incoming requests just before route declarations and after middleware express.json()
app.use(generalLimiter); 
// Middleware to sanitize req.body,req.query,req.param
app.use(xssClean);
// Middlware to apply Helmet security header
app.use(helmetMiddleware);





app.use(express.static(path.join(__dirname, '../frontend')));
app.get('/reset-password/:token', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/reset-password.html'));
});
app.use('/api/forgot-password', authLimiter);
app.use('/api/forgot-password', forgotPasswordRouter)
app.use('/api/reset-password', resetPasswordRouter);
app.use('/api/update-password', updatePasswordRouter);
app.use('/api/logout', logoutRouter);
app.use('/api/verify-email', verifyEmailRouter);
app.use('/api/resend-verification', resendVerificationRouter);
app.use('/auth', googleAuthRouter);
app.use('/api/me', meRouter);





// Bring in .env variables
const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5000;
const secret = process.env.JWT_SECRET;

// Initialize and connect to DB
// npx nodemon server2.js
// mkdir -p ~/data/db
// mongod --dbpath ~/data/db(create new instance in mongodb for new app)
mongoose.connect(MONGO_URI)
.then(()=> console.log('DB Connected'))
.catch((err) => {
  console.log('MongoDB connection error:', err);
});


// Basic Routing
app.get('/', (req, res) => {
    res.send('Hello World');
  })

// apply auth limiter to sensitive routes like signUp, login, and forgot-password
  app.use('/api/signup', authLimiter);
// Post Route include error handling
// req.body is what is sent by client
// res.json is a method provided by Express, you input an object with key-value pair
app.post('/api/signup', async (req,res) => {
  const {email, password} = req.body;
  console.log(req.body);
  // Validation to see if email or password are falsy
  // res.status is an express method
if(!email || !password){
  return res.status(400).json({error: true, message: 'Email and password are required.'})
}
// Try block to save user to DB. When you await something that could fail (like a DB write), if it throws an error, it could crash your server unless you catch it.
try {
  const existingUser = await Users.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ error: true, message: 'Email already exists.' });
    }
  // Async operation: await tells Node.js to wait until password is fully hashed before moving on
  // bcrypt.hash() is method from bcrypt library
  const hashedPassword = await bcrypt.hash(password, 10)
    // Creates new user document object
  // const newUser = Users({email, password: hashedPassword})
  // console.log(newUser)
  // Saves user to DB. Wait until MongoDB confirms until running next line of code
  // await newUser.save();
  // console.log(`New User Saved ${email} ${password}`)
  const rawToken = crypto.randomBytes(32).toString('hex');
  // crypto.createHash('sha256') is a hashing function | .update(rawToken) feeds raw token to hasher | .digest('hex) outputs final hashed string in hexadecimal format
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  // set 1-hour expiration from when user signed-up
  // Date.now() returns current time in milliseconds since January 1, 1970
  const emailTokenExpires = Date.now() + 3600000
  // Create new user document object that follows shape of Mongoose schema, so we can save it to MongoDB
  // email comes from req.body.email | password comes from user request after hashing
  const newUser = new Users({
    email,
    password: hashedPassword,
    emailToken: hashedToken,
    emailTokenExpires,
    isVerified: false
  });
  // tells Mongoose to save newUser object to MongoDB 
  await newUser.save();
// Create URL that the user will select in their email to verify their account
// verify-email.html is page user will be taken to after selecting link
  const verificationURL = `http://localhost:5000/verify-email.html?token=${rawToken}`;
// creates the Nodemailer transporter, which is like your email “delivery truck.”
// auth object logs into the email account that will send the mail
  const transporter = nodemailer.createTransport({
    service: 'Gmail',
    auth:{
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });

  await transporter.sendMail({
    //  the quotes around the sender name are part of the required formatting for email headers
    from: `"Verify your email" <${process.env.EMAIL_USER}>`,
    to: newUser.email,
    subject: `Please verify your email`,
    html: `
    <h2>Verify Your email</h2>
    <p>Click the link below to verify your account:</p>
    <a href="${verificationURL}">Verify Email</a>
    <p>This link will expire in 1-hour</p>
    `

  })
  return res.json({message: 'User registered and saved to db'})
} 
// err is variable that holds thrown error. You can name it whatever
catch(err){
  console.log('Error received', err);
  // err.code froms from mongodb error object response in server2.js
  if (err.code === 11000){
    // use .status comes from Express method. 409 is an official client-error code. If using random code, then clients may not recognize it's meaning
    return res.status(409).json({error: true, message: 'Email already exists.'})
  }
  return res.status(500).json({error: true, message: 'Server error' })
}
})

app.use('/api/login', authLimiter);
// Login Route
app.post('/api/login', async (req,res) => {
  const {email,password} = req.body;
  console.log(req.body);
  if(!email || !password) {
    return res.status(400).json({error: true, message: 'Invalid Email'})
  }
  // .findOne is a Mongoose method, Users is our MongoDB Model
try {
//   // returns either {
//   _id: new ObjectId("6622c1f3e14d56e2a62f4b82"), // auto-generated by MongoDB
//   email: 'example@email.com',                   // whatever email matched
//   password: '$2b$10$hashedPasswordHere...',     // the hashed password in your DB
//   __v: 0                                         // internal versioning field from Mongoose
// } or NULL
  const user = await Users.findOne({email})
  console.log(user)
if(!user){
  return res.status(400).json({error: true, message: 'Invalid Email'})
}

if(!user.isVerified){
  return res.status(403).json({
    error: true,
    unverified: true,
    message: 'Email not verified. Would you like us to resend the verification link?'
  })
}
// await because bcrypt.compare() is async function, meaning it takes milliseconds for a result
// bcrypt.compare is method from bcrypt library
// bcrypt.compare(plainTextPassword, hashedPassword); compares text password with hashed automatically; returns true is match, false if they do not
// password is plain text password from user; comes from request body const { email, password } = req.body;
// user.password is hashed password stored in db; comes from MongoDB user document: const user = await Users.findOne({ email });
const isMatch = await bcrypt.compare(password, user.password);
if (!isMatch){
  return res.status(400).json({error: true, message: 'Invalid password'})
}

// Create JWT token if email and password are correct
// Let’s create a token using this user’s ID and email, sign it with our secret key, and make it valid for 1 hour.
// jwt.sign() is method from jsonwebtoken library which takes 3 arguments: payload, secret, and options
const token = jwt.sign(
  // comes from ouptut of Users.findOne(). 
  {id:user._id, email: user.email},
  // .env variable
  secret,
  // expiresIn comes from npm library and cannot be custom-named
  {expiresIn: '30d'}
);

// res.cookie() is express method that stores cookie in browser | "token" is name of cookie | token is actual value of cookie
res.cookie("token", token, {
// makes cookie inaccessible to JS in browser
  httpOnly: true,
  // Controls whether cookie should only be sent over HTTPS, not HTTP
  // "only enable HTTPS-only cookies if I'm in production - let me test freely in dev"
  // process.env.NODE_ENV not in .env file. | built-in environment variable  to tell app whether it's running in dev or prod
  secure: process.env.NODE_ENV === "production",
  // browser only sends cookie if request coming from same site | prevents CSRF attacks
  sameSite: "Strict",
  // cookie will last 30 days
  maxAge: 30 * 24 * 60 * 60 * 1000

});

console.log("JWT Token:", token);
return res.status(200).json({message: 'Login successful'});

}
catch(err){
  console.log('Login Error', err)
      return res.status(500).json({ error: true, message: 'Server error during login' });

}
})

// app.get(path, middleware1, middleware2, ..., finalHandler) comes from Express
// The middleware functions must call next() to continue to the next function. The last function (with req, res) is the main route handler
app.get('/api/protected', authenticateToken, (req,res) => {
  // only runs if middleware calls next();
res.json({
  message: `You accessed a protected route`,
  user: req.user
})
});

// Global error handler AFTER all routes
// Currently, NOT in use
const errorHandler = require('./middleware/errorHandler');
app.use(errorHandler);


// Start Server
app.listen(PORT,()=>{
    console.log("Server listening on Port", PORT)
})

