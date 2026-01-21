// ============================================
// NOTES API - MAIN APPLICATION FILE
// ============================================
// PURPOSE: Entry point of the application
//
// THIS FILE:
// 1. Loads environment variables
// 2. Connects to MongoDB database
// 3. Configures Express middleware
// 4. Registers route handlers
// 5. Starts the HTTP server
//
// MVC ARCHITECTURE EXPLAINED:
// 
// MODEL (models/):
// - Defines data structure (Mongoose schemas)
// - Handles database interactions
// - Example: User.findOne(), Note.create()
//
// VIEW (not applicable in REST API):
// - In web apps with HTML, views are the UI
// - In REST APIs, we send JSON (no HTML views)
// - Frontend (React, Vue, etc.) acts as the "view"
//
// CONTROLLER (controllers/):
// - Contains business logic
// - Processes requests
// - Calls models to interact with database
// - Sends responses
//
// WHY MVC?
// ✓ Separation of concerns (each part has specific job)
// ✓ Maintainable (easy to find and fix code)
// ✓ Scalable (easy to add features)
// ✓ Testable (can test each part independently)
// ✓ Industry standard (used by professionals)
// ============================================

// ============================================
// STEP 1: LOAD ENVIRONMENT VARIABLES
// ============================================
/**
 * WHAT IS dotenv?
 * - Library that loads environment variables from .env file
 * - Makes them available in process.env object
 * - Must be called BEFORE accessing any environment variables
 * 
 * WHY LOAD FIRST?
 * - Other modules may need environment variables
 * - Database connection needs MONGO_URI
 * - JWT middleware needs JWT_SECRET
 * 
 * SECURITY NOTE:
 * - .env file should be in .gitignore
 * - Never commit secrets to version control
 * - Each environment (dev, staging, production) has its own .env
 */
require('dotenv').config();

// ============================================
// STEP 2: IMPORT REQUIRED MODULES
// ============================================
const express = require('express');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth.routes');
const notesRoutes = require('./routes/notes.routes');

/**
 * MODULE IMPORTS EXPLANATION:
 * 
 * express:
 * - Web framework for Node.js
 * - Simplifies creating API servers
 * - Provides routing, middleware, request/response handling
 * 
 * connectDB:
 * - Our custom function to connect to MongoDB
 * - Located in config/db.js
 * 
 * authRoutes & notesRoutes:
 * - Our route handlers
 * - Define API endpoints
 */

// ============================================
// STEP 3: CREATE EXPRESS APPLICATION
// ============================================
/**
 * WHAT IS app?
 * - Express application instance
 * - Main object for configuring our server
 * - Used to register middleware and routes
 */
const app = express();

// ============================================
// STEP 4: CONNECT TO DATABASE
// ============================================
/**
 * DATABASE CONNECTION:
 * - Called at startup
 * - Must succeed before app can function
 * - If connection fails, process exits (see db.js)
 */
connectDB();

// ============================================
// STEP 5: CONFIGURE MIDDLEWARE
// ============================================
/**
 * WHAT IS MIDDLEWARE?
 * - Functions that run BEFORE route handlers
 * - Have access to req and res objects
 * - Can modify request/response
 * - Can end request-response cycle
 * - Must call next() to pass control to next middleware
 * 
 * MIDDLEWARE FLOW:
 * Request → Middleware 1 → Middleware 2 → Route → Response
 * 
 * ORDER MATTERS:
 * - Middleware executes in the order it's registered
 * - Body parser must come before routes
 * - Error handlers typically come last
 */

/**
 * MIDDLEWARE 1: JSON BODY PARSER
 * 
 * PURPOSE: Parse incoming JSON requests
 * 
 * WHAT IT DOES:
 * - Reads request body
 * - Parses JSON string into JavaScript object
 * - Attaches parsed data to req.body
 * 
 * WITHOUT THIS:
 * - req.body would be undefined
 * - Can't access data sent by client
 * 
 * EXAMPLE:
 * Client sends: {"name": "John", "email": "john@email.com"}
 * Middleware parses it
 * Controller accesses: req.body.name → "John"
 */
app.use(express.json());

/**
 * MIDDLEWARE 2: CUSTOM REQUEST LOGGER
 * 
 * PURPOSE: Log every incoming request (for debugging/monitoring)
 * 
 * LEARNING POINT:
 * - This is a custom middleware (we wrote it)
 * - Shows how middleware works
 * - In production, use professional loggers (Winston, Morgan)
 * 
 * WHAT IT LOGS:
 * - HTTP method (GET, POST, PUT, DELETE)
 * - Request URL
 * - Timestamp
 * 
 * EXAMPLE OUTPUT:
 * [2024-01-15T10:30:45.123Z] POST /api/auth/login
 * [2024-01-15T10:31:12.456Z] GET /api/notes
 */
app.use((req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url}`);
  
  /**
   * MUST CALL next():
   * - Passes control to next middleware or route handler
   * - Without next(), request hangs (no response sent)
   * 
   * WHEN NOT TO CALL next():
   * - When you send a response (res.json(), res.send(), etc.)
   * - When you want to block the request
   */
  next();
});

// ============================================
// STEP 6: REGISTER ROUTES
// ============================================
/**
 * ROUTE REGISTRATION:
 * 
 * SYNTAX: app.use(path, router)
 * 
 * path: Base URL for all routes in the router
 * router: Router object containing route definitions
 * 
 * HOW IT WORKS:
 * 
 * app.use('/api/auth', authRoutes)
 * - All routes in authRoutes are prefixed with /api/auth
 * - authRoutes has: router.post('/register', ...)
 * - Final URL becomes: POST /api/auth/register
 * 
 * BENEFITS:
 * - Don't repeat /api/auth in every route
 * - Easy to change base path
 * - Organized and modular
 */

/**
 * AUTHENTICATION ROUTES:
 * 
 * Base Path: /api/auth
 * 
 * Available Endpoints:
 * POST /api/auth/register - Create new user account
 * POST /api/auth/login    - Authenticate user and get token
 */
app.use('/api/auth', authRoutes);

/**
 * NOTES ROUTES:
 * 
 * Base Path: /api/notes
 * 
 * Available Endpoints:
 * GET    /api/notes     - Get all notes (protected)
 * GET    /api/notes/:id - Get single note (protected)
 * POST   /api/notes     - Create new note (protected)
 * PUT    /api/notes/:id - Update note (protected)
 * DELETE /api/notes/:id - Delete note (protected)
 * 
 * PROTECTED = Requires JWT token in Authorization header
 */
app.use('/api/notes', notesRoutes);

// ============================================
// STEP 7: ROOT ROUTE (Welcome Message)
// ============================================
/**
 * PURPOSE: Provide info when accessing root URL
 * 
 * This helps users/developers understand:
 * - API is running
 * - Available endpoints
 * - How to use the API
 */
app.get('/', (req, res) => {
  res.json({
    message: '🎓 Welcome to Notes API - Node.js Learning Project',
    version: '1.0.0',
    description: 'A beginner-friendly REST API for managing notes with JWT authentication',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login'
      },
      notes: {
        getAll: 'GET /api/notes',
        getOne: 'GET /api/notes/:id',
        create: 'POST /api/notes',
        update: 'PUT /api/notes/:id',
        delete: 'DELETE /api/notes/:id'
      }
    },
    note: 'All /api/notes routes require JWT token in Authorization header',
    documentation: 'See route files for detailed API documentation'
  });
});

// ============================================
// STEP 8: 404 HANDLER (Route Not Found)
// ============================================
/**
 * PURPOSE: Handle requests to undefined routes
 * 
 * PLACEMENT:
 * - Must be AFTER all valid routes
 * - Acts as a "catch-all" for unmatched routes
 * 
 * WHY NEEDED?
 * - Provides clear error message
 * - Better user experience than default "Cannot GET /..."
 * - Helps debug wrong URLs
 */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    requestedUrl: req.url,
    hint: 'Check the API documentation for available endpoints'
  });
});

// ============================================
// STEP 9: START SERVER
// ============================================
/**
 * PORT CONFIGURATION:
 * 
 * Uses environment variable PORT if available
 * Falls back to 5000 if not defined
 * 
 * WHY?
 * - Flexibility for different environments
 * - Hosting platforms (Heroku, AWS) assign port dynamically
 * - Can change port without modifying code
 */
const PORT = process.env.PORT || 5000;

/**
 * START LISTENING:
 * 
 * app.listen(port, callback)
 * - Starts HTTP server
 * - Listens for incoming requests on specified port
 * - Callback executes when server is ready
 * 
 * WHAT HAPPENS:
 * 1. Server starts
 * 2. Binds to port (5000)
 * 3. Waits for HTTP requests
 * 4. Routes requests to appropriate handlers
 */
app.listen(PORT, () => {
  console.log('');
  console.log('='.repeat(50));
  console.log('🚀 NOTES API SERVER STARTED');
  console.log('='.repeat(50));
  console.log(`📡 Server is running on port: ${PORT}`);
  console.log(`🌐 Access API at: http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}`);
  console.log('='.repeat(50));
  console.log('');
  console.log('🔍 Watching for requests...');
  console.log('   (Press CTRL+C to stop the server)');
  console.log('');
});

/**
 * ============================================
 * REQUEST LIFECYCLE SUMMARY
 * ============================================
 * 
 * EXAMPLE: POST /api/notes (Create new note)
 * 
 * 1. CLIENT SENDS REQUEST:
 *    POST http://localhost:5000/api/notes
 *    Headers: Authorization: Bearer <token>
 *    Body: {"title": "New Note", "content": "Note content"}
 * 
 * 2. SERVER RECEIVES REQUEST:
 *    Express creates req and res objects
 * 
 * 3. MIDDLEWARE CHAIN:
 *    a) express.json() → Parses JSON body
 *    b) Custom logger → Logs request
 *    c) Route matcher → Finds /api/notes route
 *    d) verifyToken → Validates JWT token
 * 
 * 4. CONTROLLER EXECUTES:
 *    notesController.createNote runs
 *    - Validates input
 *    - Interacts with Note model
 *    - Note model queries MongoDB
 * 
 * 5. RESPONSE SENT:
 *    res.json({ success: true, data: newNote })
 * 
 * 6. CLIENT RECEIVES RESPONSE:
 *    Status: 201 Created
 *    Body: JSON with new note data
 */

/**
 * ============================================
 * HOW TO RUN THIS APPLICATION
 * ============================================
 * 
 * STEP 1: Install Dependencies
 * Open terminal in project folder and run:
 * npm install
 * 
 * STEP 2: Configure Environment
 * Create .env file with:
 * PORT=5000
 * MONGO_URI=your_mongodb_connection_string
 * JWT_SECRET=your_secret_key
 * 
 * STEP 3: Start MongoDB
 * Make sure MongoDB is running:
 * - Local: Start MongoDB service
 * - Cloud: Ensure MongoDB Atlas cluster is active
 * 
 * STEP 4: Start Server
 * node app.js
 * 
 * STEP 5: Test API
 * Use Postman, Thunder Client, or cURL to test endpoints
 */

/**
 * ============================================
 * TESTING WORKFLOW
 * ============================================
 * 
 * STEP 1: Register a User
 * POST /api/auth/register
 * Body: {"name": "Test", "email": "test@test.com", "password": "test123"}
 * 
 * STEP 2: Login
 * POST /api/auth/login
 * Body: {"email": "test@test.com", "password": "test123"}
 * Response: Copy the "token" value
 * 
 * STEP 3: Create a Note
 * POST /api/notes
 * Headers: Authorization: Bearer <paste_token_here>
 * Body: {"title": "My Note", "content": "Note content"}
 * Response: Copy the "_id" value
 * 
 * STEP 4: Get All Notes
 * GET /api/notes
 * Headers: Authorization: Bearer <paste_token_here>
 * 
 * STEP 5: Get Single Note
 * GET /api/notes/<note_id>
 * Headers: Authorization: Bearer <paste_token_here>
 * 
 * STEP 6: Update Note
 * PUT /api/notes/<note_id>
 * Headers: Authorization: Bearer <paste_token_here>
 * Body: {"title": "Updated", "content": "Updated content"}
 * 
 * STEP 7: Delete Note
 * DELETE /api/notes/<note_id>
 * Headers: Authorization: Bearer <paste_token_here>
 * 
 * TESTING WITH POSTMAN:
 * 1. Download Postman (postman.com)
 * 2. Create new request
 * 3. Set method (GET, POST, PUT, DELETE)
 * 4. Enter URL: http://localhost:5000/api/...
 * 5. Add headers (Authorization, Content-Type)
 * 6. Add body (for POST/PUT)
 * 7. Click "Send"
 * 8. View response
 * 
 * TESTING WITH THUNDER CLIENT (VS Code Extension):
 * 1. Install Thunder Client extension
 * 2. Click Thunder Client icon in sidebar
 * 3. New Request
 * 4. Follow same steps as Postman
 */

/**
 * ============================================
 * COMMON ERRORS AND SOLUTIONS
 * ============================================
 * 
 * ERROR: "Cannot find module 'express'"
 * SOLUTION: Run "npm install" to install dependencies
 * 
 * ERROR: "MongoDB connection error"
 * SOLUTION: Check MONGO_URI in .env file, ensure MongoDB is running
 * 
 * ERROR: "Port 5000 already in use"
 * SOLUTION: Change PORT in .env or stop other process using port 5000
 * 
 * ERROR: "Invalid token"
 * SOLUTION: Ensure token format is "Bearer <token>", check token hasn't expired
 * 
 * ERROR: "User with this email already exists"
 * SOLUTION: Use different email or login with existing account
 * 
 * ERROR: "Note not found"
 * SOLUTION: Check note ID is correct, ensure you're logged in as note owner
 */

/**
 * ============================================
 * PROJECT STRUCTURE RECAP
 * ============================================
 * 
 * notes-api/
 * │
 * ├── config/
 * │   └── db.js              → Database connection logic
 * │
 * ├── models/
 * │   ├── user.model.js      → User schema (name, email, password)
 * │   └── note.model.js      → Note schema (title, content, userId)
 * │
 * ├── controllers/
 * │   ├── auth.controller.js → Register & login logic
 * │   └── notes.controller.js → CRUD operations for notes
 * │
 * ├── middleware/
 * │   └── auth.middleware.js → JWT verification
 * │
 * ├── routes/
 * │   ├── auth.routes.js     → Authentication endpoints
 * │   └── notes.routes.js    → Notes endpoints
 * │
 * ├── .env                   → Environment variables (secrets)
 * ├── app.js                 → Main application file (THIS FILE)
 * └── package.json           → Dependencies and scripts
 * 
 * FLOW: Request → Routes → Middleware → Controllers → Models → Database
 */

// ============================================
// END OF APPLICATION
// ============================================

/**
 * CONGRATULATIONS! 🎉
 * 
 * You now have a fully functional REST API with:
 * ✓ MVC Architecture
 * ✓ MongoDB Integration
 * ✓ JWT Authentication
 * ✓ CRUD Operations
 * ✓ Security Best Practices
 * ✓ Comprehensive Documentation
 * 
 * WHAT YOU LEARNED:
 * - Node.js fundamentals
 * - Express framework
 * - MongoDB & Mongoose
 * - REST API design
 * - JWT authentication
 * - Middleware concepts
 * - MVC architecture
 * - Security practices
 * - Error handling
 * - Environment variables
 * 
 * NEXT STEPS:
 * 1. Test all endpoints
 * 2. Try to break it (learn error handling)
 * 3. Add more features (search, pagination, categories)
 * 4. Deploy to cloud (Heroku, Railway, Render)
 * 5. Build a frontend (React, Vue)
 * 6. Add more validation
 * 7. Implement refresh tokens
 * 8. Add email verification
 * 9. Implement rate limiting
 * 10. Add unit tests
 * 
 * KEEP LEARNING! 💪
 */

