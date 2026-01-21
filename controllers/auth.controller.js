// ============================================
// AUTHENTICATION CONTROLLER
// ============================================
// PURPOSE: Handle user registration and login logic
//
// WHAT IS A CONTROLLER?
// - In MVC, Controller handles the business logic
// - Takes input from routes
// - Processes data using models
// - Sends response back to client
//
// THIS CONTROLLER HANDLES:
// 1. User Registration (Sign Up)
// 2. User Login (Authentication)
// ============================================

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/user.model');

/**
 * ============================================
 * REGISTER CONTROLLER
 * ============================================
 * PURPOSE: Create a new user account
 * 
 * PROCESS FLOW:
 * 1. Get user data from request body
 * 2. Check if user already exists
 * 3. Hash the password using bcrypt
 * 4. Save user to database
 * 5. Send success response
 * 
 * HTTP METHOD: POST
 * ENDPOINT: /api/auth/register
 * ACCESS: Public (no authentication required)
 */
const register = async (req, res) => {
  try {
    // STEP 1: EXTRACT DATA FROM REQUEST BODY
    // req.body contains the JSON data sent by client
    // Example: { "name": "John", "email": "john@email.com", "password": "123456" }
    const { name, email, password } = req.body;

    // INPUT VALIDATION:
    // Check if all required fields are provided
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: name, email, password'
      });
    }

    // STEP 2: CHECK IF USER ALREADY EXISTS
    // Query database to see if email is already registered
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    // STEP 3: HASH THE PASSWORD
    /**
     * BCRYPT EXPLANATION:
     * 
     * WHAT IS SALT?
     * - Random data added to password before hashing
     * - Makes each hash unique even for same password
     * - Protects against rainbow table attacks
     * 
     * WHAT IS SALT ROUNDS?
     * - Number of times the hashing algorithm is applied
     * - Higher = more secure but slower
     * - 10 is recommended for good security/performance balance
     * 
     * EXAMPLE:
     * Password: "mypassword"
     * Salt Rounds: 10
     * Result: "$2b$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy"
     * 
     * TIME COMPLEXITY:
     * - 10 rounds = ~100ms (good for login, not noticeable to user)
     * - 15 rounds = ~3 seconds (too slow)
     * - 5 rounds = ~10ms (too fast, less secure)
     */
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // STEP 4: CREATE NEW USER
    // Save user with hashed password to database
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword  // Store ONLY hashed password, never plain text!
    });

    // STEP 5: SEND SUCCESS RESPONSE
    // We don't send password back to client (security best practice)
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: {
        id: newUser._id,
        name: newUser.name,
        email: newUser.email,
        createdAt: newUser.createdAt
      }
    });

  } catch (error) {
    // ERROR HANDLING:
    // Catch any errors (database errors, validation errors, etc.)
    console.error('Register Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
      error: error.message
    });
  }
};

/**
 * ============================================
 * LOGIN CONTROLLER
 * ============================================
 * PURPOSE: Authenticate user and provide access token
 * 
 * PROCESS FLOW:
 * 1. Get email and password from request
 * 2. Find user by email
 * 3. Verify password using bcrypt
 * 4. Generate JWT token
 * 5. Send token to client
 * 
 * HTTP METHOD: POST
 * ENDPOINT: /api/auth/login
 * ACCESS: Public
 */
const login = async (req, res) => {
  try {
    // STEP 1: EXTRACT CREDENTIALS
    const { email, password } = req.body;

    // INPUT VALIDATION:
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email and password'
      });
    }

    // STEP 2: FIND USER BY EMAIL
    // Check if user exists in database
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
      // SECURITY NOTE:
      // We don't specify whether email or password is wrong
      // This prevents attackers from knowing which accounts exist
    }

    // STEP 3: VERIFY PASSWORD
    /**
     * BCRYPT.COMPARE EXPLANATION:
     * 
     * HOW IT WORKS:
     * - Takes plain text password and hashed password
     * - Hashes the plain text password with same salt
     * - Compares the two hashes
     * - Returns true if they match, false otherwise
     * 
     * WHY NOT password === user.password?
     * - Because user.password is hashed, we can't compare directly
     * - Hashing is one-way, we can't "decrypt" it
     * - bcrypt.compare() does the work for us
     * 
     * EXAMPLE:
     * Input: "mypassword"
     * Stored: "$2b$10$N9qo8uLOickgx2ZMRZoMyeIj..."
     * bcrypt.compare() hashes input and compares → true/false
     */
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // STEP 4: GENERATE JWT TOKEN
    /**
     * JWT (JSON WEB TOKEN) EXPLANATION:
     * 
     * WHAT IS JWT?
     * - A secure way to transmit information between parties
     * - Contains three parts: Header.Payload.Signature
     * - Self-contained: includes all necessary user info
     * 
     * JWT STRUCTURE:
     * eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.    ← Header (algorithm & type)
     * eyJpZCI6IjEyMzQ1IiwiaWF0IjoxNTE2MjM5MDIyfQ.  ← Payload (user data)
     * SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c    ← Signature (verification)
     * 
     * PAYLOAD:
     * - Contains user identification data
     * - We include user ID to identify who is making requests
     * - Don't include sensitive data (password, credit cards)
     * 
     * SECRET:
     * - Used to sign the token
     * - If someone tampers with token, signature won't match
     * - Keep this secret safe (that's why it's in .env)
     * 
     * EXPIRES IN:
     * - Token automatically becomes invalid after this time
     * - Prevents stolen tokens from being used forever
     * - Common values: '1h', '24h', '7d', '30d'
     * 
     * WHY USE JWT?
     * - Stateless authentication (no session storage needed)
     * - Scalable (works across multiple servers)
     * - Mobile-friendly
     * - Industry standard
     */
    const token = jwt.sign(
      { id: user._id },              // Payload: data to encode in token
      process.env.JWT_SECRET,        // Secret: used to sign the token
      { expiresIn: '24h' }           // Options: token expires in 24 hours
    );

    // STEP 5: SEND RESPONSE WITH TOKEN
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,  // Client must save this token and send it with future requests
      data: {
        id: user._id,
        name: user.name,
        email: user.email
      }
    });

    /**
     * WHAT CLIENT SHOULD DO WITH TOKEN:
     * 
     * 1. SAVE TOKEN:
     *    - In localStorage or sessionStorage (web)
     *    - In AsyncStorage (React Native)
     *    - In cookies (with httpOnly flag)
     * 
     * 2. SEND TOKEN WITH REQUESTS:
     *    - In Authorization header
     *    - Format: "Bearer <token>"
     *    - Example: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
     * 
     * 3. LOGOUT:
     *    - Simply delete the token from storage
     *    - Server doesn't need to be notified (stateless)
     */

  } catch (error) {
    console.error('Login Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Server error during login',
      error: error.message
    });
  }
};

// EXPORT CONTROLLERS:
// Export functions so they can be used in routes
module.exports = {
  register,
  login
};

