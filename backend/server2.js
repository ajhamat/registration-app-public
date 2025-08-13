// Import Libraries
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv').config();
// Import Users model
const Users = require('./models/User.js');

// Set-up basic express app
const app = express();

// cross-origin resource sharing: allows server to control which origins can access their resources
app.use(cors());
// Needed in order to for Express to parse JSON from customer to JS object. Otherwise, req.body = undefined
app.use(express.json());

// Bring in .env variables
const MONGO_URI = process.env.MONGO_URI;
const PORT = process.env.PORT || 5000;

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
  // Creates new user document object
  const newUser = Users({email, password})
  console.log(newUser)
  // Saves user to DB. Wait until MongoDB confirms until running next line of code
  await newUser.save();
  console.log(`New User Saved ${email} ${password}`)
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


// Start Server
app.listen(PORT,()=>{
    console.log("Server listening on Port", PORT)
})



