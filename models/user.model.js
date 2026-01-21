// ============================================
// USER MODEL (Schema Definition)
// ============================================
// PURPOSE: Define the structure of User documents in MongoDB
//
// WHAT IS A MODEL?
// - In MVC, Model represents the data structure
// - Mongoose models are constructors compiled from Schema definitions
// - An instance of a model is called a document
//
// LEARNING POINTS:
// 1. Schemas enforce data structure
// 2. We can add validation rules
// 3. We can define relationships between models
// ============================================

const mongoose = require('mongoose');

/**
 * USER SCHEMA DEFINITION
 * 
 * This defines what fields a User document will have
 * and the rules for each field
 */
const userSchema = new mongoose.Schema({
  
  // NAME FIELD:
  // Stores the user's full name
  name: {
    type: String,          // Data type must be a string
    required: true,        // Cannot be empty (validation rule)
    trim: true             // Removes whitespace from both ends
  },

  // EMAIL FIELD:
  // Used as unique identifier for login
  email: {
    type: String,
    required: [true, 'Email is required'],  // Custom error message
    unique: true,          // IMPORTANT: No two users can have same email
    lowercase: true,       // Converts email to lowercase before saving
    trim: true,
    // EMAIL VALIDATION using regex pattern:
    match: [
      /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email address'
    ]
  },

  // PASSWORD FIELD:
  // Stores HASHED password (never store plain text passwords!)
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    // WHY NO SELECT?
    // select: false would exclude password by default in queries
    // We need password for login verification, so we keep it accessible
  }

}, {
  // SCHEMA OPTIONS:
  // timestamps: true automatically adds createdAt and updatedAt fields
  timestamps: true
});

/**
 * WHY IS EMAIL UNIQUE?
 * - Each user needs a unique identifier for authentication
 * - Prevents duplicate accounts
 * - MongoDB creates an index on unique fields for faster lookups
 * 
 * IMPORTANT: 
 * If you get "duplicate key error", it means email already exists
 * You must handle this in your controller with try-catch
 */

/**
 * WHY HASH PASSWORDS?
 * 
 * SECURITY BEST PRACTICE:
 * 1. Never store plain text passwords in database
 * 2. If database is compromised, attackers can't see actual passwords
 * 3. Even admins shouldn't be able to see user passwords
 * 
 * HOW IT WORKS:
 * - We use bcrypt library to hash passwords
 * - Hashing is ONE-WAY (cannot be reversed)
 * - Same password always produces same hash
 * - During login: hash the input password and compare with stored hash
 * 
 * EXAMPLE:
 * Plain: "mypassword123"
 * Hashed: "$2b$10$8K1p/a0dL3...." (60 characters, random-looking)
 * 
 * NOTE: Password hashing is done in the controller, not here in the model
 */

// CREATE THE MODEL:
// First parameter: Model name (singular, capitalized)
// Second parameter: Schema definition
// MongoDB will create a collection called "users" (lowercase, plural)
const User = mongoose.model('User', userSchema);

// EXPORT:
// Export the model so it can be used in controllers
module.exports = User;

