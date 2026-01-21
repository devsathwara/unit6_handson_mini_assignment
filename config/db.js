// ============================================
// DATABASE CONNECTION MODULE
// ============================================
// PURPOSE: This file handles the MongoDB connection logic
//
// WHY SEPARATE FILE?
// - Separation of concerns (a core MVC principle)
// - Reusability: Can be imported wherever database connection is needed
// - Maintainability: All DB logic in one place
// - Clean code: Keeps app.js focused on application logic
//
// WHAT IS MONGOOSE?
// - Mongoose is an ODM (Object Data Modeling) library for MongoDB
// - It provides a schema-based solution to model application data
// - Makes it easier to work with MongoDB using JavaScript objects
// ============================================

const mongoose = require('mongoose');
require('dotenv').config();

/**
 * connectDB Function
 * 
 * PURPOSE: Establishes connection to MongoDB database
 * 
 * ASYNC/AWAIT:
 * - Database operations take time (network latency)
 * - async/await helps handle these asynchronous operations cleanly
 * 
 * TRY-CATCH:
 * - Database connection can fail (wrong URI, network issues, server down)
 * - We must handle these errors gracefully
 */
const connectDB = async () => {
  try {
    // MONGOOSE.CONNECT EXPLANATION:
    // - Takes MongoDB URI from environment variables
    // - Returns a promise that resolves when connected
    // - Mongoose handles connection pooling automatically
    
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // SUCCESS MESSAGE:
    // - Shows which database host we're connected to
    // - Helps during debugging to confirm correct database connection
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    console.log(`📊 Database Name: ${conn.connection.name}`);

  } catch (error) {
    // ERROR HANDLING:
    // If connection fails, we log the error and exit the application
    // WHY EXIT? Because without database, the API cannot function
    
    console.error('❌ MongoDB Connection Error:', error.message);
    
    // process.exit(1):
    // - Terminates the Node.js process
    // - Exit code 1 means "failure" (0 would mean success)
    // - In production, you might want to retry instead of exiting
    process.exit(1);
  }
};

// EXPORT:
// Export the function so it can be used in app.js
module.exports = connectDB;

