// ============================================
// AUTHENTICATION ROUTES
// ============================================
// PURPOSE: Define API endpoints for user authentication
//
// WHAT ARE ROUTES?
// - Routes map HTTP requests to controller functions
// - They define the URL structure of your API
// - Routes handle the "routing" of requests to appropriate handlers
//
// WHY SEPARATE ROUTE FILES?
// - Organization: Keep related routes together
// - Maintainability: Easy to find and update routes
// - Scalability: Can add more route files as app grows
// - Clean Architecture: Separates routing logic from business logic
//
// THIS FILE HANDLES:
// - User registration
// - User login
// ============================================

const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');

/**
 * ============================================
 * WHAT IS EXPRESS.ROUTER()?
 * ============================================
 * 
 * Router is like a mini Express application
 * - Can define routes
 * - Can use middleware
 * - Can be mounted on the main app
 * 
 * BENEFITS:
 * 1. Modular routing
 * 2. Group related routes
 * 3. Apply middleware to specific route groups
 * 4. Clean and organized code structure
 * 
 * EXAMPLE FLOW:
 * Client Request: POST http://localhost:5000/api/auth/register
 *      ↓
 * app.js: app.use('/api/auth', authRoutes)
 *      ↓
 * auth.routes.js: router.post('/register', ...)
 *      ↓
 * auth.controller.js: register function
 *      ↓
 * Response sent back to client
 */

/**
 * ============================================
 * ROUTE: REGISTER NEW USER
 * ============================================
 * 
 * Full URL: POST /api/auth/register
 * 
 * METHOD: POST
 * - POST is used for creating new resources
 * - Sends data in request body
 * 
 * ACCESS: Public (no authentication required)
 * - Anyone can create an account
 * - No middleware needed
 * 
 * REQUEST BODY (JSON):
 * {
 *   "name": "John Doe",
 *   "email": "john@example.com",
 *   "password": "mypassword123"
 * }
 * 
 * RESPONSE (Success - 201):
 * {
 *   "success": true,
 *   "message": "User registered successfully",
 *   "data": {
 *     "id": "507f1f77bcf86cd799439011",
 *     "name": "John Doe",
 *     "email": "john@example.com",
 *     "createdAt": "2024-01-15T10:30:00.000Z"
 *   }
 * }
 * 
 * RESPONSE (Error - 400):
 * {
 *   "success": false,
 *   "message": "User with this email already exists"
 * }
 */
router.post('/register', authController.register);

/**
 * ============================================
 * ROUTE: LOGIN USER
 * ============================================
 * 
 * Full URL: POST /api/auth/login
 * 
 * METHOD: POST
 * - POST is used because we're sending credentials
 * - Data should not appear in URL (security)
 * 
 * ACCESS: Public
 * - Anyone can attempt to login
 * - Credentials are verified in controller
 * 
 * REQUEST BODY (JSON):
 * {
 *   "email": "john@example.com",
 *   "password": "mypassword123"
 * }
 * 
 * RESPONSE (Success - 200):
 * {
 *   "success": true,
 *   "message": "Login successful",
 *   "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
 *   "data": {
 *     "id": "507f1f77bcf86cd799439011",
 *     "name": "John Doe",
 *     "email": "john@example.com"
 *   }
 * }
 * 
 * CLIENT MUST:
 * 1. Save the token (localStorage, sessionStorage, etc.)
 * 2. Include token in Authorization header for protected routes
 * 3. Format: "Bearer <token>"
 * 
 * RESPONSE (Error - 401):
 * {
 *   "success": false,
 *   "message": "Invalid email or password"
 * }
 */
router.post('/login', authController.login);

/**
 * ============================================
 * ROUTE SYNTAX EXPLANATION
 * ============================================
 * 
 * STRUCTURE:
 * router.METHOD('path', handler)
 * 
 * METHOD: HTTP verb (get, post, put, patch, delete)
 * PATH: URL endpoint (relative to base path)
 * HANDLER: Controller function that handles the request
 * 
 * EXAMPLE WITH MIDDLEWARE:
 * router.get('/profile', authMiddleware, getProfile)
 *                          ↑              ↑
 *                    middleware      controller
 * 
 * Multiple handlers are executed left-to-right
 * Middleware must call next() to proceed to controller
 */

/**
 * ============================================
 * HTTP STATUS CODES USED
 * ============================================
 * 
 * 200 OK:
 * - Request succeeded (login successful)
 * 
 * 201 Created:
 * - New resource created (user registered)
 * 
 * 400 Bad Request:
 * - Invalid input (missing fields, duplicate email)
 * 
 * 401 Unauthorized:
 * - Authentication failed (wrong password, missing token)
 * 
 * 404 Not Found:
 * - Resource doesn't exist (user not found)
 * 
 * 500 Internal Server Error:
 * - Server error (database connection failed, etc.)
 */

/**
 * ============================================
 * TESTING THESE ROUTES
 * ============================================
 * 
 * USING POSTMAN / THUNDER CLIENT:
 * 
 * 1. REGISTER:
 *    - Method: POST
 *    - URL: http://localhost:5000/api/auth/register
 *    - Headers: Content-Type: application/json
 *    - Body (raw JSON):
 *      {
 *        "name": "Test User",
 *        "email": "test@example.com",
 *        "password": "test123"
 *      }
 * 
 * 2. LOGIN:
 *    - Method: POST
 *    - URL: http://localhost:5000/api/auth/login
 *    - Headers: Content-Type: application/json
 *    - Body (raw JSON):
 *      {
 *        "email": "test@example.com",
 *        "password": "test123"
 *      }
 *    - Copy the "token" from response
 *    - Use this token for protected routes
 */

// EXPORT ROUTER:
// Export so it can be mounted in app.js
module.exports = router;

