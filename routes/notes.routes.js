// ============================================
// NOTES ROUTES
// ============================================
// PURPOSE: Define API endpoints for notes CRUD operations
//
// SECURITY:
// - All routes are PROTECTED (require authentication)
// - verifyToken middleware checks JWT before allowing access
// - Users can only access their own notes
//
// THIS FILE HANDLES:
// - Get all notes
// - Get single note
// - Create note
// - Update note
// - Delete note
// ============================================

const express = require('express');
const router = express.Router();
const notesController = require('../controllers/notes.controller');
const verifyToken = require('../middleware/auth.middleware');

/**
 * ============================================
 * APPLYING MIDDLEWARE TO ALL ROUTES
 * ============================================
 * 
 * METHOD 1 (Individual):
 * router.get('/notes', verifyToken, notesController.getAllNotes);
 * router.post('/notes', verifyToken, notesController.createNote);
 * 
 * METHOD 2 (Apply to all - what we're using):
 * router.use(verifyToken);
 * router.get('/notes', notesController.getAllNotes);
 * 
 * BENEFIT of router.use():
 * - Applies middleware to ALL routes below it
 * - Don't need to add verifyToken to each route
 * - Cleaner code
 * - If you add new routes, they're automatically protected
 */

// PROTECT ALL ROUTES IN THIS FILE:
// Every route below this line requires a valid JWT token
router.use(verifyToken);

/**
 * ============================================
 * ROUTE: GET ALL NOTES
 * ============================================
 * 
 * Full URL: GET /api/notes
 * 
 * METHOD: GET
 * - Used for retrieving data
 * - No request body
 * 
 * ACCESS: Private (requires authentication)
 * 
 * HEADERS REQUIRED:
 * Authorization: Bearer <your_jwt_token>
 * 
 * RESPONSE (Success - 200):
 * {
 *   "success": true,
 *   "count": 2,
 *   "data": [
 *     {
 *       "_id": "507f1f77bcf86cd799439011",
 *       "title": "Meeting Notes",
 *       "content": "Discuss project timeline",
 *       "userId": "507f1f77bcf86cd799439012",
 *       "createdAt": "2024-01-15T10:30:00.000Z",
 *       "updatedAt": "2024-01-15T10:30:00.000Z"
 *     },
 *     {
 *       "_id": "507f1f77bcf86cd799439013",
 *       "title": "Grocery List",
 *       "content": "Buy milk, eggs, bread",
 *       "userId": "507f1f77bcf86cd799439012",
 *       "createdAt": "2024-01-14T09:20:00.000Z",
 *       "updatedAt": "2024-01-14T09:20:00.000Z"
 *     }
 *   ]
 * }
 * 
 * IMPORTANT:
 * - Only returns notes belonging to logged-in user
 * - Sorted by newest first
 */
router.get('/', notesController.getAllNotes);

/**
 * ============================================
 * ROUTE: GET SINGLE NOTE BY ID
 * ============================================
 * 
 * Full URL: GET /api/notes/:id
 * 
 * ROUTE PARAMETERS:
 * :id is a URL parameter (placeholder)
 * Example: GET /api/notes/507f1f77bcf86cd799439011
 * In controller, access with: req.params.id
 * 
 * METHOD: GET
 * ACCESS: Private
 * 
 * HEADERS REQUIRED:
 * Authorization: Bearer <your_jwt_token>
 * 
 * RESPONSE (Success - 200):
 * {
 *   "success": true,
 *   "data": {
 *     "_id": "507f1f77bcf86cd799439011",
 *     "title": "Meeting Notes",
 *     "content": "Discuss project timeline",
 *     "userId": "507f1f77bcf86cd799439012",
 *     "createdAt": "2024-01-15T10:30:00.000Z",
 *     "updatedAt": "2024-01-15T10:30:00.000Z"
 *   }
 * }
 * 
 * RESPONSE (Error - 404):
 * {
 *   "success": false,
 *   "message": "Note not found or you do not have permission to access it"
 * }
 */
router.get('/:id', notesController.getNoteById);

/**
 * ============================================
 * ROUTE: CREATE NEW NOTE
 * ============================================
 * 
 * Full URL: POST /api/notes
 * 
 * METHOD: POST
 * - Used for creating new resources
 * 
 * ACCESS: Private
 * 
 * HEADERS REQUIRED:
 * Content-Type: application/json
 * Authorization: Bearer <your_jwt_token>
 * 
 * REQUEST BODY (JSON):
 * {
 *   "title": "New Note Title",
 *   "content": "Note content goes here"
 * }
 * 
 * NOTE: No need to send userId - it's automatically set from JWT token
 * 
 * RESPONSE (Success - 201):
 * {
 *   "success": true,
 *   "message": "Note created successfully",
 *   "data": {
 *     "_id": "507f1f77bcf86cd799439014",
 *     "title": "New Note Title",
 *     "content": "Note content goes here",
 *     "userId": "507f1f77bcf86cd799439012",
 *     "createdAt": "2024-01-15T11:00:00.000Z",
 *     "updatedAt": "2024-01-15T11:00:00.000Z"
 *   }
 * }
 */
router.post('/', notesController.createNote);

/**
 * ============================================
 * ROUTE: UPDATE NOTE
 * ============================================
 * 
 * Full URL: PUT /api/notes/:id
 * 
 * METHOD: PUT
 * - Used for updating resources
 * - PUT typically replaces entire resource
 * - PATCH would update specific fields (not implemented here)
 * 
 * ACCESS: Private
 * 
 * HEADERS REQUIRED:
 * Content-Type: application/json
 * Authorization: Bearer <your_jwt_token>
 * 
 * URL PARAMETER:
 * :id - The ID of the note to update
 * Example: PUT /api/notes/507f1f77bcf86cd799439011
 * 
 * REQUEST BODY (JSON):
 * {
 *   "title": "Updated Title",
 *   "content": "Updated content"
 * }
 * 
 * You can send only the fields you want to update:
 * {
 *   "title": "Updated Title"
 * }
 * 
 * RESPONSE (Success - 200):
 * {
 *   "success": true,
 *   "message": "Note updated successfully",
 *   "data": {
 *     "_id": "507f1f77bcf86cd799439011",
 *     "title": "Updated Title",
 *     "content": "Updated content",
 *     "userId": "507f1f77bcf86cd799439012",
 *     "createdAt": "2024-01-15T10:30:00.000Z",
 *     "updatedAt": "2024-01-15T11:30:00.000Z"
 *   }
 * }
 * 
 * RESPONSE (Error - 404):
 * {
 *   "success": false,
 *   "message": "Note not found or you do not have permission to update it"
 * }
 */
router.put('/:id', notesController.updateNote);

/**
 * ============================================
 * ROUTE: DELETE NOTE
 * ============================================
 * 
 * Full URL: DELETE /api/notes/:id
 * 
 * METHOD: DELETE
 * - Used for deleting resources
 * 
 * ACCESS: Private
 * 
 * HEADERS REQUIRED:
 * Authorization: Bearer <your_jwt_token>
 * 
 * URL PARAMETER:
 * :id - The ID of the note to delete
 * Example: DELETE /api/notes/507f1f77bcf86cd799439011
 * 
 * NO REQUEST BODY NEEDED
 * 
 * RESPONSE (Success - 200):
 * {
 *   "success": true,
 *   "message": "Note deleted successfully",
 *   "data": {
 *     "_id": "507f1f77bcf86cd799439011",
 *     "title": "Deleted Note",
 *     "content": "This note was deleted",
 *     "userId": "507f1f77bcf86cd799439012",
 *     "createdAt": "2024-01-15T10:30:00.000Z",
 *     "updatedAt": "2024-01-15T10:30:00.000Z"
 *   }
 * }
 * 
 * RESPONSE (Error - 404):
 * {
 *   "success": false,
 *   "message": "Note not found or you do not have permission to delete it"
 * }
 */
router.delete('/:id', notesController.deleteNote);

/**
 * ============================================
 * REST API CONVENTIONS SUMMARY
 * ============================================
 * 
 * RESOURCE: /api/notes
 * 
 * GET    /api/notes      → Get all notes
 * GET    /api/notes/:id  → Get single note
 * POST   /api/notes      → Create new note
 * PUT    /api/notes/:id  → Update note
 * DELETE /api/notes/:id  → Delete note
 * 
 * PATTERN:
 * - Collection endpoint: /api/notes (plural)
 * - Individual endpoint: /api/notes/:id
 * - HTTP method indicates action
 * - No verbs in URL (use HTTP methods instead)
 * 
 * BAD DESIGN (don't do this):
 * POST /api/getNotes
 * POST /api/createNote
 * POST /api/updateNote
 * 
 * GOOD DESIGN (what we're doing):
 * GET    /api/notes
 * POST   /api/notes
 * PUT    /api/notes/:id
 */

/**
 * ============================================
 * TESTING THESE ROUTES
 * ============================================
 * 
 * PREREQUISITE:
 * 1. Register a user
 * 2. Login to get JWT token
 * 3. Copy the token
 * 
 * USING POSTMAN / THUNDER CLIENT:
 * 
 * 1. GET ALL NOTES:
 *    - Method: GET
 *    - URL: http://localhost:5000/api/notes
 *    - Headers:
 *      Authorization: Bearer <paste_your_token_here>
 * 
 * 2. CREATE NOTE:
 *    - Method: POST
 *    - URL: http://localhost:5000/api/notes
 *    - Headers:
 *      Content-Type: application/json
 *      Authorization: Bearer <paste_your_token_here>
 *    - Body (raw JSON):
 *      {
 *        "title": "My First Note",
 *        "content": "This is the note content"
 *      }
 *    - Copy the "_id" from response
 * 
 * 3. GET SINGLE NOTE:
 *    - Method: GET
 *    - URL: http://localhost:5000/api/notes/<note_id>
 *    - Headers:
 *      Authorization: Bearer <paste_your_token_here>
 * 
 * 4. UPDATE NOTE:
 *    - Method: PUT
 *    - URL: http://localhost:5000/api/notes/<note_id>
 *    - Headers:
 *      Content-Type: application/json
 *      Authorization: Bearer <paste_your_token_here>
 *    - Body (raw JSON):
 *      {
 *        "title": "Updated Title",
 *        "content": "Updated content"
 *      }
 * 
 * 5. DELETE NOTE:
 *    - Method: DELETE
 *    - URL: http://localhost:5000/api/notes/<note_id>
 *    - Headers:
 *      Authorization: Bearer <paste_your_token_here>
 * 
 * COMMON ERRORS:
 * 
 * 401 Unauthorized:
 * - Token missing or invalid
 * - Token expired
 * - Wrong format (must be "Bearer <token>")
 * 
 * 404 Not Found:
 * - Note ID doesn't exist
 * - Note belongs to different user
 * 
 * 400 Bad Request:
 * - Missing required fields
 * - Invalid data format
 */

// EXPORT ROUTER:
module.exports = router;

