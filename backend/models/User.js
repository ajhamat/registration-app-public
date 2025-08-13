const mongoose = require('mongoose');
// Mongoose schemas have 2 arguments: schema definition eg. fields like email,password,etc. | schema options object like timestamps

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true
      },
      password: {
        type: String,
        // Since Google users don't have password on my webapp, make password optional
        required: false
      },
      googleId: {
        type: String,
        unique: true,
        // Since googleId is unique, MongoDB would make it required... sparse makes it optional
        // meant for users who login manually through my web app
        sparse: true 
      },
      name: {
        type: String
      },
      resetPasswordToken: String,
      resetPasswordExpires: Date,
      isVerified: {
        type: Boolean,
        default: false
      },
      emailToken:{
        type: String
      },
      emailTokenExpires:{
        type:Date
      }
    },
    // timestamps is a schema-wide option, not a field, so it's passed as the 2nd argument
  {timestamps: true});


    module.exports = mongoose.model('User', userSchema);


    
    
