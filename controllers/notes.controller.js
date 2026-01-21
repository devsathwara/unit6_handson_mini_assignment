// ============================================
// NOTES CONTROLLER
// ============================================
// PURPOSE: Handle all CRUD operations for notes
//
// CRUD OPERATIONS:
// C - Create (POST)
// R - Read (GET)
// U - Update (PUT/PATCH)
// D - Delete (DELETE)
//
// SECURITY:
// - All routes are protected (require authentication)
// - Users can only access their own notes
// - This is AUTHORIZATION (checking permissions)
// ============================================

const Note = require('../models/note.model');

/**
 * ============================================
 * GET ALL NOTES (of logged-in user)
 * ============================================
 * 
 * PURPOSE: Retrieve all 
 * notes belonging to the authenticated user
 * 
 * HTTP METHOD: GET
 * ENDPOINT: /api/notes
 * ACCESS: Private (requires authentication)
 * 
 * AUTHORIZATION:
 * - User can only see their own notes
 * - We use req.userId (set by auth middleware)
 */
const getAllNotes = async (req, res) => {
  try {
    // IMPORTANT: req.userId comes from auth middleware
    // It was extracted from the JWT token and attached to request
    
    /**
     * QUERY EXPLANATION:
     * 
     * Note.find({ userId: req.userId })
     * - Finds all notes where userId matches the logged-in user's ID
     * - This is how we ensure users only see their own notes
     * 
     * EXAMPLE:
     * If user ID is "507f1f77bcf86cd799439011"
     * It will only return notes with userId: "507f1f77bcf86cd799439011"
     * 
     * WHY THIS MATTERS (Security):
     * - Without this filter, user would see ALL notes in database
     * - This is a critical security measure
     * - Each user's data is isolated
     */
    const notes = await Note.find({ userId: req.userId })
      .sort({ createdAt: -1 }); // Sort by newest first (-1 = descending)

    // Send response with notes array
    res.status(200).json({
      success: true,
      count: notes.length,
      data: notes
    });

  } catch (error) {
    console.error('Get All Notes Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error fetching notes',
      error: error.message
    });
  }
};

/**
 * ============================================
 * GET SINGLE NOTE BY ID
 * ============================================
 * 
 * PURPOSE: Retrieve one specific note
 * 
 * HTTP METHOD: GET
 * ENDPOINT: /api/notes/:id
 * ACCESS: Private
 * 
 * URL PARAMETER:
 * :id in the route becomes req.params.id
 * Example: /api/notes/507f1f77bcf86cd799439011
 * → req.params.id = "507f1f77bcf86cd799439011"
 */
const getNoteById = async (req, res) => {
  try {
    const noteId = req.params.id;

    /**
     * AUTHORIZATION CHECK:
     * 
     * We query with BOTH noteId AND userId
     * This ensures:
     * 1. Note exists
     * 2. Note belongs to the logged-in user
     * 
     * If note doesn't exist OR belongs to another user,
     * findOne returns null
     */
    const note = await Note.findOne({
      _id: noteId,
      userId: req.userId  // Ensures user can only access their own notes
    });

    if (!note) {
      return res.status(404).json({
        success: false,
        message: 'Note not found or you do not have permission to access it'
      });
      // NOTE: We don't specify whether note doesn't exist
      // or user lacks permission (security best practice)
    }

    res.status(200).json({
      success: true,
      data: note
    });

  } catch (error) {
    console.error('Get Note By ID Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error fetching note',
      error: error.message
    });
  }
};

/**
 * ============================================
 * CREATE NEW NOTE
 * ============================================
 * 
 * PURPOSE: Add a new note to the database
 * 
 * HTTP METHOD: POST
 * ENDPOINT: /api/notes
 * ACCESS: Private
 * 
 * REQUEST BODY:
 * {
 *   "title": "Meeting Notes",
 *   "content": "Discuss project timeline and deliverables"
 * }
 */
const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    // INPUT VALIDATION:
    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both title and content'
      });
    }

    /**
     * CREATE NOTE:
     * 
     * Important: We automatically set userId from req.userId
     * User doesn't send userId in request body
     * We add it programmatically for security
     * 
     * WHY?
     * - Prevents users from creating notes for other users
     * - userId comes from verified JWT token (trustworthy)
     * - Client-sent userId could be manipulated
     */
    const newNote = await Note.create({
      title,
      content,
      userId: req.userId  // Automatically associate with logged-in user
    });

    res.status(201).json({
      success: true,
      message: 'Note created successfully',
      data: newNote
    });

  } catch (error) {
    console.error('Create Note Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error creating note',
      error: error.message
    });
  }
};

/**
 * ============================================
 * UPDATE NOTE
 * ============================================
 * 
 * PURPOSE: Modify an existing note
 * 
 * HTTP METHOD: PUT
 * ENDPOINT: /api/notes/:id
 * ACCESS: Private
 * 
 * REQUEST BODY:
 * {
 *   "title": "Updated Title",
 *   "content": "Updated Content"
 * }
 */
const updateNote = async (req, res) => {
  try {
    const noteId = req.params.id;
    const { title, content } = req.body;

    // INPUT VALIDATION:
    if (!title && !content) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update (title or content)'
      });
    }

    /**
     * AUTHORIZATION + UPDATE:
     * 
     * findOneAndUpdate with userId filter ensures:
     * 1. Note exists
     * 2. Note belongs to logged-in user
     * 3. Updates the note
     * 
     * OPTIONS:
     * - new: true → returns updated document (not old version)
     * - runValidators: true → runs schema validation on update
     */
    const updatedNote = await Note.findOneAndUpdate(
      {
        _id: noteId,
        userId: req.userId  // Security: only update if note belongs to user
      },
      { title, content },
      {
        new: true,           // Return updated document
        runValidators: true  // Run schema validation
      }
    );

    if (!updatedNote) {
      return res.status(404).json({
        success: false,
        message: 'Note not found or you do not have permission to update it'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Note updated successfully',
      data: updatedNote
    });

  } catch (error) {
    console.error('Update Note Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error updating note',
      error: error.message
    });
  }
};

/**
 * ============================================
 * DELETE NOTE
 * ============================================
 * 
 * PURPOSE: Remove a note from the database
 * 
 * HTTP METHOD: DELETE
 * ENDPOINT: /api/notes/:id
 * ACCESS: Private
 */
const deleteNote = async (req, res) => {
  try {
    const noteId = req.params.id;

    /**
     * AUTHORIZATION + DELETE:
     * 
     * findOneAndDelete with userId filter ensures:
     * 1. Note exists
     * 2. Note belongs to logged-in user
     * 3. Deletes the note
     * 
     * If either condition fails, returns null
     */
    const deletedNote = await Note.findOneAndDelete({
      _id: noteId,
      userId: req.userId  // Security: only delete if note belongs to user
    });

    if (!deletedNote) {
      return res.status(404).json({
        success: false,
        message: 'Note not found or you do not have permission to delete it'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Note deleted successfully',
      data: deletedNote  // Return deleted note for confirmation
    });

  } catch (error) {
    console.error('Delete Note Error:', error);
    
    res.status(500).json({
      success: false,
      message: 'Error deleting note',
      error: error.message
    });
  }
};

/**
 * ============================================
 * SUMMARY: AUTHORIZATION IN THIS CONTROLLER
 * ============================================
 * 
 * EVERY QUERY includes: { userId: req.userId }
 * 
 * This is CRITICAL for security:
 * - Users cannot access other users' notes
 * - Users cannot modify other users' notes
 * - Users cannot delete other users' notes
 * 
 * AUTHENTICATION vs AUTHORIZATION:
 * 
 * AUTHENTICATION (handled by middleware):
 * - Verifies user identity (checks JWT token)
 * - Answers: "Who are you?"
 * 
 * AUTHORIZATION (handled in controllers):
 * - Verifies user permissions (checks userId in queries)
 * - Answers: "Can you do this?"
 * 
 * EXAMPLE SCENARIO:
 * 1. User A logs in → gets token with userId: "123"
 * 2. User A tries to delete note with ID "999"
 * 3. Middleware verifies token (authentication passes)
 * 4. Controller checks if note "999" belongs to user "123"
 * 5. If note belongs to User B (userId: "456"), deletion fails
 * 6. This is authorization in action
 */

// EXPORT ALL CONTROLLERS:
module.exports = {
  getAllNotes,
  getNoteById,
  createNote,
  updateNote,
  deleteNote
};

