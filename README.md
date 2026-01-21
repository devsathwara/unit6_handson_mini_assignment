# 📝 Notes Management REST API

A **beginner-friendly** REST API built with **Node.js**, **Express**, **MongoDB**, and **JWT Authentication** for educational purposes.

This project demonstrates **MVC architecture** and covers fundamental concepts from **Node.js Units 1-6**.

---

## 🎯 Learning Objectives

This project teaches:
- ✅ Node.js fundamentals
- ✅ Express framework
- ✅ MongoDB & Mongoose ODM
- ✅ RESTful API design
- ✅ JWT authentication & authorization
- ✅ Middleware concepts
- ✅ MVC architecture pattern
- ✅ Security best practices
- ✅ Environment variables
- ✅ Error handling

---

## 🗂️ Project Structure

```
notes-api/
│
├── config/
│   └── db.js                  # Database connection
│
├── models/
│   ├── user.model.js          # User schema
│   └── note.model.js          # Note schema
│
├── controllers/
│   ├── auth.controller.js     # Registration & login logic
│   └── notes.controller.js    # CRUD operations for notes
│
├── middleware/
│   └── auth.middleware.js     # JWT token verification
│
├── routes/
│   ├── auth.routes.js         # Authentication endpoints
│   └── notes.routes.js        # Notes endpoints
│
├── .env                       # Environment variables (create from .env.example)
├── .env.example               # Template for environment variables
├── .gitignore                 # Files to exclude from Git
├── app.js                     # Main application entry point
├── package.json               # Dependencies and scripts
└── README.md                  # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **MongoDB** - Choose one:
  - Local: [Download MongoDB](https://www.mongodb.com/try/download/community)
  - Cloud: [MongoDB Atlas (Free)](https://www.mongodb.com/cloud/atlas)
- **API Testing Tool** (choose one):
  - [Postman](https://www.postman.com/downloads/)
  - [Thunder Client](https://www.thunderclient.com/) (VS Code extension)

### Installation

1. **Navigate to project folder:**
   ```bash
   cd unit6_handson_mini_assignment
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   
   Copy `.env.example` to `.env`:
   ```bash
   copy .env.example .env
   ```
   
   Edit `.env` and update values:
   ```
   PORT=5000
   MONGO_URI=mongodb://localhost:27017/notes-db
   JWT_SECRET=your_secret_key_here
   ```

4. **Start MongoDB** (if using local installation):
   ```bash
   # Start MongoDB service
   # Windows: Start MongoDB service from Services
   # Mac: brew services start mongodb-community
   # Linux: sudo systemctl start mongod
   ```

5. **Run the application:**
   ```bash
   npm start
   ```
   
   You should see:
   ```
   🚀 NOTES API SERVER STARTED
   📡 Server is running on port: 5000
   🌐 Access API at: http://localhost:5000
   ✅ MongoDB Connected
   ```

---

## 📡 API Endpoints

### Base URL
```
http://localhost:5000
```

### Authentication Routes (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and get JWT token |

### Notes Routes (Protected - Requires JWT Token)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notes` | Get all notes of logged-in user |
| GET | `/api/notes/:id` | Get single note by ID |
| POST | `/api/notes` | Create new note |
| PUT | `/api/notes/:id` | Update existing note |
| DELETE | `/api/notes/:id` | Delete note |

---

## 🧪 Testing the API

### Step 1: Register a User

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-15T10:30:00.000Z"
  }
}
```

---

### Step 2: Login

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "data": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

**📌 Important:** Copy the `token` value. You'll need it for protected routes.

---

### Step 3: Create a Note

**Endpoint:** `POST /api/notes`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "My First Note",
  "content": "This is the content of my note."
}
```

**Response:**
```json
{
  "success": true,
  "message": "Note created successfully",
  "data": {
    "_id": "507f1f77bcf86cd799439012",
    "title": "My First Note",
    "content": "This is the content of my note.",
    "userId": "507f1f77bcf86cd799439011",
    "createdAt": "2024-01-15T10:35:00.000Z",
    "updatedAt": "2024-01-15T10:35:00.000Z"
  }
}
```

---

### Step 4: Get All Notes

**Endpoint:** `GET /api/notes`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

**Response:**
```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "507f1f77bcf86cd799439012",
      "title": "My First Note",
      "content": "This is the content of my note.",
      "userId": "507f1f77bcf86cd799439011",
      "createdAt": "2024-01-15T10:35:00.000Z",
      "updatedAt": "2024-01-15T10:35:00.000Z"
    }
  ]
}
```

---

### Step 5: Update a Note

**Endpoint:** `PUT /api/notes/:id`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Updated Note Title",
  "content": "Updated note content."
}
```

---

### Step 6: Delete a Note

**Endpoint:** `DELETE /api/notes/:id`

**Headers:**
```
Authorization: Bearer YOUR_TOKEN_HERE
```

---

## 🔐 Security Features

- **Password Hashing:** Uses bcrypt with salt rounds
- **JWT Authentication:** Stateless token-based auth
- **Authorization:** Users can only access their own notes
- **Environment Variables:** Secrets stored securely
- **Input Validation:** Validates all user inputs
- **Error Handling:** Graceful error responses

---

## 🏗️ MVC Architecture

This project follows the **Model-View-Controller** pattern:

### **Model** (`models/`)
- Defines data structure using Mongoose schemas
- Handles database interactions
- Example: `User`, `Note`

### **View** (Not applicable in REST API)
- REST APIs return JSON data
- Frontend applications (React, Vue) act as the "View"

### **Controller** (`controllers/`)
- Contains business logic
- Processes requests and responses
- Calls models to interact with database
- Example: `authController.login()`, `notesController.createNote()`

### **Routes** (`routes/`)
- Maps HTTP endpoints to controller functions
- Applies middleware

### **Middleware** (`middleware/`)
- Functions that execute before controllers
- Example: JWT verification

---

## 📚 Key Concepts Covered

### 1. **Middleware**
Functions that run before route handlers:
```javascript
app.use(express.json());              // Parse JSON bodies
app.use(verifyToken);                 // Verify JWT token
app.use((req, res, next) => {         // Custom logger
  console.log(`${req.method} ${req.url}`);
  next();
});
```

### 2. **JWT Authentication**
```javascript
// Generate token (login)
const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

// Verify token (middleware)
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

### 3. **Password Hashing**
```javascript
// Hash password (register)
const hashedPassword = await bcrypt.hash(password, 10);

// Compare password (login)
const isValid = await bcrypt.compare(password, user.password);
```

### 4. **Mongoose Relationships**
```javascript
// Reference relationship (one-to-many)
userId: {
  type: mongoose.Schema.Types.ObjectId,
  ref: 'User',
  required: true
}
```

---

## ❓ Common Errors & Solutions

| Error | Solution |
|-------|----------|
| `Cannot find module 'express'` | Run `npm install` |
| `MongoDB connection error` | Check `MONGO_URI` in `.env`, ensure MongoDB is running |
| `Port 5000 already in use` | Change `PORT` in `.env` or stop process using port 5000 |
| `Invalid token` | Ensure format is `Bearer <token>`, check token hasn't expired |
| `User already exists` | Use different email or login with existing account |
| `Note not found` | Check note ID is correct, ensure you're logged in as note owner |

---

## 🛠️ Technologies Used

- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB ODM
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **dotenv** - Environment variables management

---

## 📖 Further Learning

### Suggested Improvements:
1. Add pagination to GET /api/notes
2. Implement search functionality
3. Add note categories/tags
4. Email verification on registration
5. Refresh token implementation
6. Rate limiting (prevent API abuse)
7. Unit tests with Jest
8. API documentation with Swagger
9. File upload (attach files to notes)
10. Deploy to cloud (Heroku, Railway, Render)

---

## 👨‍🏫 For Students

This project demonstrates industry-standard practices:

✅ **Clean Code:** Well-commented and readable  
✅ **Security:** Password hashing, JWT, authorization  
✅ **Architecture:** MVC pattern for scalability  
✅ **REST Principles:** Standard HTTP methods and status codes  
✅ **Error Handling:** Graceful error responses  
✅ **Environment Variables:** Secure configuration management  

---

## 📝 License

This project is created for **educational purposes**.

---

## 🤝 Contributing

This is a teaching project. Feel free to:
- Fork the repository
- Add features
- Submit improvements
- Use it for learning

---

## 📞 Support

If you encounter any issues:
1. Check the comments in the code files
2. Review this README
3. Check common errors section
4. Review Node.js and Express documentation

---

**Happy Learning! 🚀**

Built with ❤️ for Node.js students

#   u n i t 6 _ h a n d s o n _ m i n i _ a s s i g n m e n t  
 