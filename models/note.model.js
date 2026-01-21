// ============================================
// NOTE MODEL (Schema Definition)
// ============================================
// PURPOSE: Define the structure of Note documents in MongoDB
//
// DATABASE RELATIONSHIP:
// This model demonstrates a ONE-TO-MANY relationship:
// - One User can have Many Notes
// - Each Note belongs to One User
// ============================================

const mongoose = require('mongoose');

/**
 * NOTE SCHEMA DEFINITION
 * 
 * This defines the structure of a note document
 * and establishes relationship with User model
 */
const noteSchema = new mongoose.Schema({

  // TITLE FIELD:
  // The heading or subject of the note
  title: {
    type: String,
    required: [true, 'Note title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },

  // CONTENT FIELD:
  // The main body text of the note
  content: {
    type: String,
    required: [true, 'Note content is required'],
    trim: true,
    maxlength: [5000, 'Content cannot exceed 5000 characters']
  },

  // USER ID FIELD (FOREIGN KEY):
  // This creates the relationship between Note and User
  userId: {
    type: mongoose.Schema.Types.ObjectId,  // Special type for MongoDB IDs
    ref: 'User',                            // References the User model
    required: true                          // Every note must belong to a user
  }

  /**
   * UNDERSTANDING THE RELATIONSHIP:
   * 
   * WHAT IS ObjectId?
   * - MongoDB's special data type for unique identifiers
   * - Every document gets a unique _id field of type ObjectId
   * - Example: "507f1f77bcf86cd799439011"
   * 
   * WHAT IS ref: 'User'?
   * - Creates a reference to the User model
   * - Allows us to use Mongoose's populate() method
   * - Similar to foreign key in SQL databases
   * 
   * WHY REFERENCE INSTEAD OF EMBEDDING?
   * 
   * REFERENCING (What we're doing):
   * - Store only the user's ID in the note
   * - Good when relationship is one-to-many
   * - Prevents data duplication
   * - Easy to update user info without updating all notes
   * 
   * EMBEDDING (Alternative approach):
   * - Store entire user object inside note
   * - Good for one-to-few relationships
   * - Creates data duplication
   * - Harder to update
   * 
   * EXAMPLE DATA STRUCTURE:
   * {
   *   _id: "65f1b2c3d4e5f6a7b8c9d0e1",
   *   title: "Grocery List",
   *   content: "Buy milk, eggs, bread",
   *   userId: "65f1b2c3d4e5f6a7b8c9d0e0",  // <-- Reference to User
   *   createdAt: "2024-01-15T10:30:00.000Z",
   *   updatedAt: "2024-01-15T10:30:00.000Z"
   * }
   */

}, {
  // SCHEMA OPTIONS:
  timestamps: true  // Automatically adds createdAt and updatedAt
});

/**
 * QUERYING WITH RELATIONSHIPS:
 * 
 * FIND ALL NOTES OF A USER:
 * await Note.find({ userId: req.userId });
 * 
 * POPULATE USER DETAILS (if needed):
 * await Note.find({ userId: req.userId }).populate('userId', 'name email');
 * This replaces userId with actual user object containing name and email
 */

// CREATE THE MODEL:
// MongoDB will create a collection called "notes" (lowercase, plural)
const Note = mongoose.model('Note', noteSchema);

// EXPORT:
module.exports = Note;

