const mongoose = require('mongoose');
const passportLocalMongoose = require('passport-local-mongoose');

const userSchema = new mongoose.Schema({
    email: { 
        type: String, 
        required: true, 
        unique: true,
        lowercase: true, // Ensure email is always in lowercase
    },
    name: { type: String, required: true },
    address: { type: String, required: true },
    image_url: { type: String, required: true }, // Store the URL of the user image
    mobno: { type: String, required: true }
});

// Attach passport-local-mongoose plugin to handle password hashing & auth methods
// Configure passport-local-mongoose to use email as the username
userSchema.plugin(passportLocalMongoose, { usernameField: 'email' });

module.exports = mongoose.model('User', userSchema);
