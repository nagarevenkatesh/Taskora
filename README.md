# Taskora - Modern Task & Workflow Management

A full-stack task and workflow management web application built with the MERN stack (MongoDB, Express.js, React.js, Node.js). Taskora provides a secure, intuitive environment for organizing tasks, tracking deadlines, analyzing productivity statistics, and filtering workflows.

---

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Application Workflow](#application-workflow)
- [Authentication Flow](#authentication-flow)
- [Database Models](#database-models)
- [API Endpoints](#api-endpoints)
- [Search, Filter, Sort & Pagination](#search-filter-sort--pagination)
- [Dashboard Statistics](#dashboard-statistics)
- [Environment Variables](#environment-variables)
- [Installation & Local Setup](#installation--local-setup)
- [Running with Docker](#running-with-docker)
- [Automated Testing](#automated-testing)
- [Screenshots](#screenshots)
- [Future Improvements](#future-improvements)

---

## Features

- **Secure Authentication**: User registration and login using JWT (JSON Web Tokens) with salted bcrypt password hashing and automatic session management.
- **Task CRUD Operations**: Create, read, update, and delete tasks with strict user data isolation (users can only access their own tasks).
- **Search & Multi-Filtering**: Instant keyword search across task titles and descriptions combined with multi-attribute filters (Status, Priority).
- **Flexible Sorting**: Sort tasks by Newest, Oldest, Title (A-Z / Z-A), Due Date, Priority, or Status.
- **Server-Side Pagination**: Clean pagination slice calculation with configurable limit bounds (max 50 per page).
- **Productivity Dashboard**: Aggregate metrics calculation (Total, To Do, In Progress, Completed, High Priority, and Overdue tasks).
- **Security & Reliability**: Built-in Express rate limiting, Helmet HTTP security headers, CORS origin protection, and Zod input validation.
- **Zero-Dependency Toast System**: Instant user feedback notifications for task mutations, validation alerts, and errors.
- **Responsive Modern UI**: Modern dark aesthetic with glassmorphism cards, clear status badges, and mobile-friendly layouts.
- **Docker Ready**: Multi-container orchestration setup with Docker Compose, Nginx Alpine, Node.js, and MongoDB.

---

## Technology Stack

### Backend
- **Runtime**: Node.js (v20+ ES Modules)
- **Framework**: Express.js (v5)
- **Database**: MongoDB with Mongoose ODM
- **Validation**: Zod (Schema-based request validation)
- **Authentication**: JSON Web Tokens (`jsonwebtoken`) & `bcryptjs`
- **Security**: `helmet`, `cors`, `express-rate-limit`
- **Testing**: Jest & Supertest

### Frontend
- **Framework**: React.js (v19)
- **Build Tool**: Vite
- **Routing**: React Router (v7)
- **HTTP Client**: Axios with interceptors
- **Styling**: Vanilla CSS Design System with CSS variables and responsive grid/flexbox

### Containerization & Deployment
- **Docker & Docker Compose**
- **Web Server / Reverse Proxy**: Nginx (Alpine)

---

## Project Structure

```text
TaskFlow/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection logic
│   │   ├── controllers/
│   │   │   ├── authController.js     # User registration, login, and profile
│   │   │   └── taskController.js     # Task CRUD, filters, pagination, and statistics
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT verification and user extraction
│   │   │   ├── errorMiddleware.js    # 404 and global error handlers
│   │   │   └── validateMiddleware.js # Zod validation schema runner
│   │   ├── models/
│   │   │   ├── Task.js               # Task schema and query indexes
│   │   │   └── User.js               # User schema with password hashing
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # Authentication route declarations
│   │   │   └── taskRoutes.js         # Task route declarations
│   │   ├── utils/
│   │   │   └── generateToken.js      # JWT token sign utility
│   │   ├── app.js                    # Express app configuration & middleware
│   │   └── server.js                 # Database startup and server entry point
│   ├── tests/
│   │   ├── auth.test.js              # Authentication API tests
│   │   ├── tasks.test.js             # Task CRUD and authorization isolation tests
│   │   └── features.test.js          # Search, filter, sort, pagination, and stats tests
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── DeleteConfirmModal.jsx # Delete confirmation dialog
│   │   │   ├── EmptyState.jsx         # Empty query and task placeholders
│   │   │   ├── FilterBar.jsx          # Search and filter toolbar
│   │   │   ├── LoadingSpinner.jsx     # Loading indicators
│   │   │   ├── Navbar.jsx             # Top navigation and user profile logout
│   │   │   ├── Pagination.jsx         # Page navigation controls
│   │   │   ├── ProtectedRoute.jsx     # Route authentication guard
│   │   │   ├── StatsCard.jsx          # Metric cards with status badges
│   │   │   ├── TaskCard.jsx           # Task item card with actions
│   │   │   ├── TaskForm.jsx           # Task creation and edit form
│   │   │   ├── TaskModal.jsx          # Modal wrapper for task form
│   │   │   └── Toast.jsx              # Floating toast notification component
│   │   ├── context/
│   │   │   ├── AuthContext.jsx        # Global authentication state
│   │   │   └── ToastContext.jsx       # Global notification queue
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx          # Main application dashboard
│   │   │   ├── Login.jsx              # Sign in page
│   │   │   ├── NotFound.jsx           # 404 page
│   │   │   └── Register.jsx           # Account creation page
│   │   ├── services/
│   │   │   └── api.js                 # Axios instance with auth interceptors
│   │   ├── App.css                    # Component and responsive styles
│   │   ├── App.jsx                    # Route definitions
│   │   ├── index.css                  # Global styles, variables, and resets
│   │   └── main.jsx                   # React root entry point
│   ├── .dockerignore
│   ├── .env.example
│   ├── .gitignore
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── docker-compose.yml
└── README.md
```

---

## Application Workflow

1. **Sign Up / Sign In**: User registers with name, email, and password or logs in with existing credentials.
2. **Session Initialization**: Backend issues a signed JWT; frontend stores it in `localStorage` and initializes the user session.
3. **Dashboard Load**: User is navigated to `/dashboard`. The frontend simultaneously fetches:
   - Aggregated task metrics (`/api/tasks/stats`).
   - Paginated task items (`/api/tasks?page=1&limit=6`).
4. **Task Management**:
   - **Create**: Click "+ Add Task", fill in title, description, priority, status, and due date.
   - **Edit**: Click the edit button on any card to update fields.
   - **Delete**: Click the delete button and confirm deletion in the confirmation modal.
5. **Search & Filter**: Type into the search bar or select dropdown filters to instantly refine tasks by status, priority, or sort order.
6. **Logout**: Click the user profile badge in the navigation bar to destroy the local token and return to the login screen.

---

## Authentication Flow

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant Frontend as React Client
    participant AuthContext as AuthContext / API Service
    participant Backend as Express API
    participant DB as MongoDB

    User->>Frontend: Enter credentials & submit Login form
    Frontend->>Backend: POST /api/auth/login { email, password }
    Backend->>DB: Find user by email (include password hash)
    DB-->>Backend: Return user record
    Backend->>Backend: Compare password using bcrypt.compare()
    Backend->>Backend: Generate JWT token (jwt.sign)
    Backend-->>Frontend: HTTP 200 { user, token }
    Frontend->>AuthContext: Store token in localStorage & update user state
    Frontend->>User: Redirect to /dashboard
    Frontend->>Backend: GET /api/tasks (Authorization: Bearer <token>)
    Backend->>Backend: authMiddleware verifies token & attaches req.user
    Backend->>DB: Query tasks matching req.user._id
    DB-->>Backend: Return user tasks
    Backend-->>Frontend: HTTP 200 { tasks, pagination }
```

---

## Database Models

### 1. User Model (`User.js`)
| Field | Type | Required | Constraints / Defaults |
| :--- | :--- | :--- | :--- |
| `name` | String | Yes | Trimmed, min 2 chars |
| `email` | String | Yes | Unique, lowercase, valid email regex |
| `password` | String | Yes | Min 6 chars, `select: false` by default |
| `createdAt` | Date | Auto | Timestamps enabled |
| `updatedAt` | Date | Auto | Timestamps enabled |

### 2. Task Model (`Task.js`)
| Field | Type | Required | Constraints / Defaults |
| :--- | :--- | :--- | :--- |
| `title` | String | Yes | Trimmed, 3–150 characters |
| `description` | String | No | Max 1000 characters, default: `""` |
| `status` | String | Yes | Enum: `['todo', 'in-progress', 'completed']`, default: `'todo'` |
| `priority` | String | Yes | Enum: `['low', 'medium', 'high']`, default: `'medium'` |
| `dueDate` | Date | No | Valid Date or `null`, default: `null` |
| `user` | ObjectId | Yes | Reference to `User` model (`ref: 'User'`) |
| `createdAt` | Date | Auto | Indexed for sorting |
| `updatedAt` | Date | Auto | Timestamps enabled |

**Indexes**:
- `{ user: 1 }`
- `{ user: 1, status: 1 }`
- `{ user: 1, priority: 1 }`
- `{ title: 'text', description: 'text' }`

---

## API Endpoints

### Authentication Routes (`/api/auth`)
| Method | Endpoint | Purpose | Auth Required | Key Request Body Fields |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/api/auth/register` | Register new user account | No | `name`, `email`, `password` |
| `POST` | `/api/auth/login` | Authenticate user & get token | No | `email`, `password` |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | **Yes** | *None* (Bearer token) |

### Task Routes (`/api/tasks`)
| Method | Endpoint | Purpose | Auth Required | Key Request Body / Query |
| :--- | :--- | :--- | :---: | :--- |
| `POST` | `/api/tasks` | Create a new task | **Yes** | `title`, `description`, `status`, `priority`, `dueDate` |
| `GET` | `/api/tasks` | List user tasks (with search/filters) | **Yes** | Query: `search`, `status`, `priority`, `sortBy`, `order`, `page`, `limit` |
| `GET` | `/api/tasks/:id` | Get single task by ID | **Yes** | *None* (ID in route param) |
| `PUT` | `/api/tasks/:id` | Update an existing task | **Yes** | `title`, `description`, `status`, `priority`, `dueDate` (partial allowed) |
| `DELETE` | `/api/tasks/:id` | Delete a task by ID | **Yes** | *None* (ID in route param) |
| `GET` | `/api/tasks/stats` | Aggregate dashboard statistics | **Yes** | *None* |

### Health Check Route
| Method | Endpoint | Purpose | Auth Required | Response |
| :--- | :--- | :--- | :---: | :--- |
| `GET` | `/api/health` | Service uptime and status check | No | `{ status: "ok", environment: "..." }` |

---

## Search, Filter, Sort & Pagination

The `GET /api/tasks` endpoint supports combining multiple query parameters:

| Parameter | Type | Options / Example | Description |
| :--- | :--- | :--- | :--- |
| `search` | String | `?search=meeting` | Case-insensitive search on `title` and `description` |
| `status` | String | `?status=in-progress` | Filter by `todo`, `in-progress`, or `completed` |
| `priority` | String | `?priority=high` | Filter by `low`, `medium`, or `high` |
| `sortBy` | String | `?sortBy=dueDate` | Allowed: `title`, `priority`, `status`, `dueDate`, `createdAt`, `updatedAt` |
| `order` | String | `?order=asc` | `asc` or `desc` (default `desc`) |
| `page` | Integer | `?page=2` | Page number (default: `1`) |
| `limit` | Integer | `?limit=6` | Items per page (default: `10`, max: `50`) |

---

## Dashboard Statistics

`GET /api/tasks/stats` returns an aggregated metrics payload calculated via a MongoDB aggregation pipeline:

```json
{
  "success": true,
  "data": {
    "total": 12,
    "todo": 4,
    "inProgress": 3,
    "completed": 5,
    "low": 2,
    "medium": 6,
    "high": 4,
    "overdue": 1
  }
}
```

> **Overdue Rule**: A task is classified as overdue if `dueDate` exists, `dueDate < Date.now()`, and `status !== 'completed'`.

---

## Environment Variables

### Backend (`backend/.env`)
| Variable | Example Value | Description |
| :--- | :--- | :--- |
| `PORT` | `5000` | Port for Express HTTP server |
| `NODE_ENV` | `development` | Environment mode (`development` or `production`) |
| `MONGODB_URI` | `mongodb://localhost:27017/taskflow` | MongoDB connection string |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed CORS origin |
| `JWT_SECRET` | `your_secret_key_here` | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | JWT expiration duration |

### Frontend (`frontend/.env`)
| Variable | Example Value | Description |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:5000/api` | Base URL of the backend API |

---

## Installation & Local Setup

### Prerequisites
- Node.js (v18 or v20+)
- MongoDB running locally on port 27017 (or MongoDB Atlas connection string)
- npm or yarn

### 1. Clone the repository
```bash
git clone https://github.com/your-username/taskflow.git
cd taskflow
```

### 2. Configure environment files
```bash
# Setup backend environment
cp backend/.env.example backend/.env

# Setup frontend environment
cp frontend/.env.example frontend/.env
```

### 3. Install dependencies & run backend
```bash
cd backend
npm install
npm run dev
```
Backend will start on `http://localhost:5000`.

### 4. Install dependencies & run frontend
```bash
# In a new terminal tab
cd frontend
npm install
npm run dev
```
Frontend will be accessible at `http://localhost:5173`.

---

## Running with Docker

Run the entire stack (Frontend, Backend, and MongoDB) with a single command:

```bash
docker compose up --build
```

- **Frontend Application**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000/api`
- **MongoDB**: `localhost:27017` (persisted in volume `mongodb_data`)

To stop containers:
```bash
docker compose down
```

---

## Automated Testing

Taskora includes automated test suites covering authentication, task CRUD, query filtering, pagination, data isolation, and statistics.

```bash
cd backend
npm test
```

### Test Coverage Summary:
- **Authentication**: User registration, duplicate email rejection, login validation, bad password handling, JWT extraction.
- **Task CRUD**: Authenticated creation, invalid payload rejection, updating, deletion, and cross-user data isolation.
- **Query Features**: Keyword search, multi-field filtering, sorting, pagination bounds, statistics calculation, and health checks.

```text
Test Suites: 3 passed, 3 total
Tests:       28 passed, 28 total
Snapshots:   0 total
Time:        ~2.5s
```

---

## Screenshots

<!-- Add application screenshots here -->
*(Add screenshots of Login, Registration, Dashboard, Filter Bar, and Task Modal here)*

---

## Future Improvements

- [ ] **Collaborative Workspaces**: Assign tasks to multiple team members within shared project boards.
- [ ] **Kanban Board View**: Drag-and-drop board interface for visual workflow tracking.
- [ ] **Email Notifications & Reminders**: Automated reminders for tasks nearing due dates.
- [ ] **Activity History & Audit Logs**: Detailed change log of task modifications.
- [ ] **Data Export**: Export task lists and statistics to CSV and PDF formats.

---

## License

This project is open source and available under the [ISC License](LICENSE).
