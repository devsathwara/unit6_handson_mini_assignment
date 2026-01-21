// ============================================
// AUTHENTICATION MIDDLEWARE
// ============================================
// PURPOSE: Protect routes by verifying JWT tokens
//
// WHAT IS MIDDLEWARE?
// - Functions that execute BEFORE the final route handler
// - Have access to request (req) and response (res) objects
// - Can modify req/res or end the request-response cycle
// - Must call next() to pass control to next middleware/handler
//
// MIDDLEWARE FLOW:
// Request → Middleware 1 → Middleware 2 → Route Handler → Response
//              ↓                ↓              ↓
//           next()          next()        res.json()
//
// THIS MIDDLEWARE:
// - Extracts JWT token from request header
// - Verifies token is valid
// - Attaches user ID to request object
// - Blocks unauthorized requests
// ============================================

const jwt = require('jsonwebtoken');

/**
 * ============================================
 * VERIFY TOKEN MIDDLEWARE
 * ============================================
 * 
 * PURPOSE: Ensure only authenticated users can access protected routes
 * 
 * AUTHENTICATION vs AUTHORIZATION:
 * 
 * AUTHENTICATION (What this middleware does):
 * - Verifies "Who are you?"
 * - Checks if user has valid credentials (JWT token)
 * - Example: Proving you have an account
 * 
 * AUTHORIZATION (Happens in controllers):
 * - Verifies "What can you do?"
 * - Checks if user has permission for specific action
 * - Example: Can you edit THIS note? (check if it's your note)
 * 
 * ANALOGY:
 * - Authentication = Showing ID at airport security
 * - Authorization = Checking your ticket to see which gate you can enter
 */
const verifyToken = (req, res, next) => {
  try {
    // STEP 1: GET TOKEN FROM REQUEST HEADER
    /**
     * AUTHORIZATION HEADER FORMAT:
     * 
     * Standard format: "Bearer <token>"
     * Example: "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
     * 
     * WHY "Bearer"?
     * - It's the authentication scheme name
     * - Means "the bearer (holder) of this token"
     * - Industry standard for token-based auth
     * 
     * Other auth schemes (not used here):
     * - Basic (username:password in base64)
     * - Digest
     * - OAuth
     */
    const authHeader = req.headers['authorization'];

    // Check if Authorization header exists
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    /**
     * EXTRACT TOKEN:
     * 
     * authHeader = "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
     * We need to remove "Bearer " part and get only the token
     * 
     * METHOD 1 (using split):
     * authHeader.split(' ')[1]
     * → splits by space, takes second part
     * 
     * METHOD 2 (using substring):
     * authHeader.substring(7)
     * → removes first 7 characters ("Bearer ")
     */
    const token = authHeader.split(' ')[1]; // Remove "Bearer " prefix

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token format.'
      });
    }

    // STEP 2: VERIFY TOKEN
    /**
     * JWT.VERIFY EXPLANATION:
     * 
     * WHAT IT DOES:
     * 1. Checks if token signature is valid (not tampered with)
     * 2. Checks if token is expired
     * 3. Decodes the payload and returns it
     * 
     * PARAMETERS:
     * - token: The JWT string to verify
     * - secret: Must match the secret used to sign the token
     * 
     * RETURNS:
     * - Decoded payload object if valid
     * - Example: { id: "507f1f77bcf86cd799439011", iat: 1516239022, exp: 1516325422 }
     * 
     * THROWS ERROR IF:
     * - Token is expired
     * - Token signature is invalid
     * - Token is malformed
     * 
     * PAYLOAD FIELDS:
     * - id: The user ID we stored during login
     * - iat: Issued At (timestamp when token was created)
     * - exp: Expiration (timestamp when token expires)
     */
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // STEP 3: ATTACH USER ID TO REQUEST
    /**
     * WHY ATTACH TO req?
     * 
     * - The request object persists through the middleware chain
     * - Next middleware/controller can access req.userId
     * - This way, route handlers know WHO is making the request
     * - No need to decode token again in every controller
     * 
     * EXAMPLE USAGE IN CONTROLLER:
     * const userId = req.userId;
     * const notes = await Note.find({ userId });
     */
    req.userId = decoded.id;

    // STEP 4: CALL NEXT()
    /**
     * WHAT IS next()?
     * 
     * - A function that passes control to the next middleware
     * - If you don't call next(), the request hangs
     * - After next(), this middleware's job is done
     * 
     * REQUEST FLOW EXAMPLE:
     * 
     * Client Request: GET /api/notes
     *      ↓
     * Middleware: verifyToken (this function)
     *      ↓ (if token valid)
     *   next() called
     *      ↓
     * Route Handler: getAllNotes controller
     *      ↓
     * Response sent back to client
     * 
     * If token is invalid, we send error response and DON'T call next()
     * This stops the request from reaching the route handler
     */
    next();

  } catch (error) {
    // ERROR HANDLING:
    /**
     * COMMON JWT ERRORS:
     * 
     * 1. TokenExpiredError:
     *    - Token has passed its expiration time
     *    - Client needs to login again to get new token
     * 
     * 2. JsonWebTokenError:
     *    - Token is malformed or signature is invalid
     *    - Token might have been tampered with
     * 
     * 3. NotBeforeError:
     *    - Token is not yet valid (nbf claim)
     *    - Rare, used for scheduled token activation
     */
    
    console.error('Token Verification Error:', error.message);

    // Determine error message based on error type
    let message = 'Invalid token';
    
    if (error.name === 'TokenExpiredError') {
      message = 'Token has expired. Please login again.';
    } else if (error.name === 'JsonWebTokenError') {
      message = 'Invalid or malformed token.';
    }

    res.status(401).json({
      success: false,
      message
    });
  }
};

/**
 * ============================================
 * HOW TO USE THIS MIDDLEWARE
 * ============================================
 * 
 * In route files:
 * 
 * PUBLIC ROUTE (no authentication):
 * router.post('/register', authController.register);
 * 
 * PROTECTED ROUTE (requires authentication):
 * router.get('/notes', verifyToken, notesController.getAllNotes);
 *                        ↑
 *                   middleware runs first
 * 
 * WHAT HAPPENS:
 * 1. Request hits the route
 * 2. verifyToken middleware runs first
 * 3. If token is valid, next() is called
 * 4. notesController.getAllNotes executes
 * 5. Response is sent back
 * 
 * If token is invalid:
 * - verifyToken sends error response
 * - next() is NOT called
 * - Controller never executes
 * - Request ends with 401 Unauthorized
 */

// EXPORT:
module.exports = verifyToken;

