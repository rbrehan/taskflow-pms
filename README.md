TaskFlow – Project Management System

TaskFlow is a full-stack Project Management System designed to help users organize projects, manage tasks, track progress, and stay on top of deadlines through an interactive Kanban board.

Features

Authentication

- User registration and login
- JWT-based authentication
- Protected application routes
- Logout functionality

Dashboard

- Overview of project and task statistics
- Recent projects and tasks
- Progress tracking

Project Management

- Create projects
- View all projects
- Update project details
- Delete projects
- Track project status and deadlines

Task Management

- Create, edit, and delete tasks
- Assign tasks to users
- Organize tasks by project
- Set task priorities and due dates
- Track overdue tasks

Kanban Board

- Drag-and-drop task management
- Four task status columns:
  - Todo
  - In Progress
  - Review
  - Done

Search, Filters and Sorting

- Search tasks by title
- Filter tasks by project
- Filter by priority and status
- Sort tasks by due date
- Clear applied filters

Technology Stack

Frontend

- React
- Vite
- Tailwind CSS
- React Router
- Axios
- Lucide React
- @dnd-kit

Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcryptjs
- Helmet
- CORS

Project Structure

taskflow-pms/
│
├── client/
│   ├── public/
│   ├── src/
│   ├── .env
│   └── package.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   │
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md

Getting Started

Follow these instructions to run TaskFlow locally.

Prerequisites

Install the following:

- Node.js and npm
- MongoDB Atlas account or a MongoDB instance
- Git

1. Clone the repository

git clone https://github.com/rbrehan/taskflow-pms.git
cd taskflow-pms

2. Configure the backend

Navigate to the server directory:

cd server
npm install

Create a ".env" file in the "server" directory using ".env.example" as a reference.

Configure the following environment variables:

PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173

Replace the MongoDB connection string and JWT secret with your own values.

3. Configure the frontend

Open another terminal and navigate to the client directory:

cd client
npm install

Create a ".env" file in the "client" directory:

VITE_API_URL=http://localhost:5000/api

This configures the frontend Axios client to communicate with the backend API.

4. Run the application

Start the backend from the "server" directory:

npm run dev

Start the frontend from the "client" directory in a separate terminal:

npm run dev

Open the frontend in your browser:

http://localhost:5173

Backend health check:

http://localhost:5000/api/health

API Documentation

Base URL:

http://localhost:5000/api

Authentication Routes

Method| Endpoint| Description
POST| "/auth/register"| Register a new user
POST| "/auth/login"| Log in
GET| "/auth/me"| Get authenticated user
POST| "/auth/logout"| Log out

Project Routes

These routes require authentication.

Method| Endpoint| Description
POST| "/projects"| Create a project
GET| "/projects"| Get all projects
GET| "/projects/:id"| Get a project
PATCH| "/projects/:id"| Update a project
DELETE| "/projects/:id"| Delete a project

Task Routes

These routes require authentication.

Method| Endpoint| Description
POST| "/tasks"| Create a task
GET| "/tasks"| Get tasks with filters
GET| "/tasks/kanban"| Get Kanban board data
GET| "/tasks/:id"| Get a task
PATCH| "/tasks/:id"| Update a task
DELETE| "/tasks/:id"| Delete a task

Supported query parameters for "GET /tasks":

Parameter| Purpose
"project"| Filter by project ID
"search"| Search by task title
"status"| Filter by task status
"priority"| Filter by priority
"sort"| Sort using "newest", "oldest", "dueDate", or "priority"

Example:

GET /api/tasks?status=Todo&priority=High&sort=dueDate

Kanban board example:

GET /api/tasks/kanban?project=PROJECT_ID

Dashboard Route

Method| Endpoint| Description
GET| "/dashboard"| Get dashboard statistics and information

The dashboard route requires authentication.

Security

- Password hashing using bcryptjs
- JWT-based authentication
- Protected project, task, and dashboard endpoints
- Environment variables for sensitive configuration
- Helmet security middleware
- Configured CORS policy

Screenshots

Application screenshots will be added here.

Suggested screenshots:

- Login and Registration
- Dashboard
- Projects page
- Task Management / Kanban Board
- Task filters and search

Running the Production Build

To create a frontend production build:

cd client
npm run build

To run the frontend lint checks:

cd client
npm run lint

Repository

GitHub: https://github.com/rbrehan/taskflow-pms

Author

Developed as a full-stack Project Management System technical assessment.