# Student Registration Management System

A modern, responsive, full-stack Student Registration Management System built with React.js, Node.js, Express.js, and MySQL. It features a professional administration dashboard, responsive record management table, floating action controls, and input validation.

---

## Features

- **College Administration Dashboard**: Metric overview cards displaying statistics (total enrollments, branches, departments, recent registrations) with modern icons and visual department progress bars.
- **Dynamic Student Registration**: Multi-section card layout grouping student fields with validation checking (required fields, valid email, and non-future birth date).
- **Unique Register Number Audit**: Real-time checking on the register number to prevent duplicates.
- **Full CRUD Support**: Create, Read, Update, and Delete student records with dynamic state updating and confirmations.
- **Micro-interactions & UX**: Custom toast notifications for action confirmations and beautiful hover effects.
- **Mobile Responsive Design**: Clean grid and fluid table designs adapting smoothly to mobile, tablet, and desktop screens.

---

## Tech Stack

- **Frontend**: React.js (Vite), React Router DOM (Navigation), Lucide React (Icons).
- **Backend**: Node.js, Express.js.
- **Database**: MySQL (using connection pool with `mysql2/promise`).
- **Styling**: Vanilla CSS (Premium Slate & Indigo system, glassmorphism shadows).

---

## Project Folder Structure

```text
registration-form/
├── backend/
│   ├── routes/
│   │   └── students.js       # Student CRUD API Routes
│   ├── .env                  # Environment configuration
│   ├── db.js                 # Database connection & self-initialization pool
│   ├── package.json          # Node dependencies & scripts
│   ├── server.js             # Express application entry point
│   └── test-db.js            # DB connectivity verification utility
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Dashboard.jsx   # Student Management Dashboard & metrics
│   │   │   ├── StudentForm.jsx # Add / Edit Student Registration Form
│   │   │   └── StudentList.jsx # Responsive table list of student records
│   │   ├── context/
│   │   │   └── ToastContext.jsx# Application notification banner provider
│   │   ├── services/
│   │   │   └── api.js          # REST API Client logic using fetch
│   │   ├── App.jsx             # Main routing layout & navigation header/footer
│   │   ├── index.css           # Vanilla CSS design tokens & components
│   │   └── main.jsx            # React mounting script
│   ├── package.json          # Vite React dependencies
│   └── vite.config.js        # Vite build tool configuration
├── schema.sql                # MySQL Database schema definition
└── README.md                 # Setup & installation guide
```

---

## API Routes Overview

| Method | Endpoint | Description | Payloads / Query Parameters |
| :--- | :--- | :--- | :--- |
| **GET** | `/api/students` | Get all student records | None |
| **GET** | `/api/students/:id` | Get student by primary ID | None |
| **GET** | `/api/students/check-register/:registerNumber` | Checks if a register number already exists | Optional query: `?excludeId=ID` (for updates) |
| **POST** | `/api/students` | Create a new student record | JSON payload with student properties |
| **PUT** | `/api/students/:id` | Update an existing student | JSON payload with updated properties |
| **DELETE**| `/api/students/:id` | Delete a student record | None |

---

## Step-by-Step Installation Guide

### Prerequisites
Make sure you have the following installed on your machine:
- **Node.js** (v16.0 or higher recommended)
- **NPM** (normally bundled with Node.js)
- **MySQL Server** (running locally or remotely)

---

### Step 1: Database Setup
1. Start your local MySQL Server.
2. Open your MySQL client (CLI, phpMyAdmin, DBeaver, etc.).
3. Execute the SQL statements found inside [schema.sql](file:///d:/registration%20form/schema.sql) to create the database and set up the `students` table structure:
   ```sql
   CREATE DATABASE IF NOT EXISTS student_db;
   USE student_db;
   -- Schema details are in schema.sql
   ```

*Note: The backend application includes a self-initialization hook. If your MySQL server is running and configured correctly in the backend `.env`, it will automatically create the `student_db` database and `students` table upon starting the server for the first time.*

---

### Step 2: Backend Configuration & Start
1. Navigate into the `backend/` directory:
   ```bash
   cd backend
   ```
2. Open [.env](file:///d:/registration%20form/backend/.env) and edit your MySQL credentials if they differ from the default localhost values:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password_here
   DB_NAME=student_db
   DB_PORT=3306
   ```
3. Test your database connection by running the sanity check script:
   ```bash
   node test-db.js
   ```
   If successful, it will display `SUCCESS: Connected to MySQL successfully!`.
4. Run the backend in development mode (auto-reloads on edits):
   ```bash
   npm run dev
   ```
   The server will start on port `5000` (or the port specified in `.env`).

---

### Step 3: Frontend Configuration & Start
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Start the React/Vite development server:
   ```bash
   npm run dev
   ```
3. Open the output URL (usually `http://localhost:5173`) in your web browser.

---

## Form Validation Rules
The frontend and backend validate fields to ensure data integrity:
1. **Required Fields**: First Name, Last Name, Register Number, Date of Birth, Branch, Department, Father Name, Mother Name, and Email Address.
2. **Email Formatting**: RegEx matches standard email layout (`user@domain.ext`).
3. **Birthdate constraint**: Date of Birth cannot be a future date.
4. **Uniqueness constraint**: Duplicate Register Numbers are rejected at the frontend and backend levels.
