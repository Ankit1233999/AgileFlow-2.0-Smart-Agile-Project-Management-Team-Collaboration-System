# AgileFlow 2.0 – Project Documentation

**Project Title:** AgileFlow 2.0 – Project and Task Management System  
**Project Type:** Full-Stack Web Application (MERN Stack)  
**Academic Context:** B.Tech CSE Minor Project  

---

## 1. Abstract & Objectives

**AgileFlow 2.0** is a modern, responsive SaaS-style project and task management web application designed for student teams and small software groups. It replaces scattered spreadsheets and chat messages with a single workspace where teams can plan projects, assign tasks, track progress on a Kanban board, and review completion analytics.

### Key Objectives
- Provide secure user registration and login using **JWT** and **bcryptjs**.
- Allow users to create, edit, and delete **Projects** with start dates and deadlines.
- Enable **Task Management** with priorities (`Low`, `Medium`, `High`), deadlines, assignees, and statuses (`To Do`, `In Progress`, `Completed`).
- Provide an interactive **Kanban Board** with drag-and-drop status updates.
- Offer **Team Management**, **Reports & Analytics**, and **Profile/Settings** management.

---

## 2. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React.js 18, Vite 6, JavaScript (ES6+), HTML5, CSS3, React Router DOM v6, Lucide React |
| **Backend** | Node.js, Express.js (REST APIs) |
| **Database** | MongoDB, Mongoose ODM |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), Password Hashing (`bcryptjs`) |
| **Tools** | VS Code, Git & GitHub, Postman |

---

## 3. System Architecture

1. **Client (React + Vite)** runs on `http://localhost:5173`.
2. **API Service (`frontend/src/services/api.js`)** sends HTTP requests (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) with the `Authorization: Bearer <token>` header to `http://localhost:5000/api`.
3. **Express Server (`backend/server.js`)** validates CORS, parses JSON bodies, and routes requests through `authMiddleware` (`protect`) to the appropriate controller.
4. **Controllers** apply validation and interact with **MongoDB** via **Mongoose Models**.
5. **Error Middleware (`errorMiddleware.js`)** returns consistent JSON error responses.

---

## 4. Database Models (Mongoose)

1. **User (`backend/models/User.js`)**
   - `name` (String, required)
   - `email` (String, required, unique, lowercase)
   - `password` (String, required, minlength 6, hashed via `bcryptjs` pre-save hook)
   - `role` (String, default `'Developer'`)

2. **Project (`backend/models/Project.js`)**
   - `title` (String, required)
   - `description` (String)
   - `startDate` (Date, required)
   - `deadline` (Date, required)
   - `owner` (ObjectId ref `User`, required)

3. **Task (`backend/models/Task.js`)**
   - `title` (String, required)
   - `description` (String)
   - `status` (Enum: `'To Do' | 'In Progress' | 'Completed'`)
   - `priority` (Enum: `'Low' | 'Medium' | 'High'`)
   - `dueDate` (Date, required)
   - `project` (ObjectId ref `Project`)
   - `assignedTo` (ObjectId ref `User`)
   - `assignedToName` (String, default `'Unassigned'`)
   - `createdBy` (ObjectId ref `User`, required)

4. **Team (`backend/models/Team.js`)**
   - `teamName` (String, required)
   - `owner` (ObjectId ref `User`, required)
   - `members` (Array of `{ user (ref User), name, email, role }`)

---

## 5. REST API Reference

### Authentication (`/api/auth`)
- `POST /api/auth/register` – Register a new user and return JWT token.
- `POST /api/auth/login` – Authenticate user and return JWT token.
- `GET /api/auth/me` – *(Protected)* Get logged-in user profile.
- `PUT /api/auth/profile` – *(Protected)* Update name, email, or role.
- `PUT /api/auth/password` – *(Protected)* Verify current password and update password.

### Projects (`/api/projects`) *(Protected)*
- `POST /api/projects` – Create a new project.
- `GET /api/projects` – List all projects owned by the user.
- `GET /api/projects/:id` – Get a single project by ID.
- `PUT /api/projects/:id` – Update project details.
- `DELETE /api/projects/:id` – Delete project and its associated tasks.

### Tasks (`/api/tasks`) *(Protected)*
- `POST /api/tasks` – Create a new task.
- `GET /api/tasks` – List all tasks created by the user.
- `PUT /api/tasks/:id` – Update task details.
- `PATCH /api/tasks/:id/status` – Update task status (used by Kanban drag-and-drop and inline status selector).
- `DELETE /api/tasks/:id` – Delete a task.

### Teams (`/api/teams`) *(Protected)*
- `GET /api/teams` – List user's teams and members.
- `POST /api/teams` – Create a team or add a new team member.

### Dashboard (`/api/dashboard`) *(Protected)*
- `GET /api/dashboard/stats` – Return total projects, total tasks, completed/pending counts, overall progress percentage, recent projects, and recent tasks.

---

## 6. Viva / Presentation Quick Q&A

- **Q: How are passwords stored securely?**  
  **A:** Using `bcryptjs` with a 10-round salt inside a Mongoose `pre('save')` hook in `User.js`. Plain-text passwords are never stored in MongoDB.
- **Q: How does JWT authentication protect private routes?**  
  **A:** Upon login or registration, the backend signs a JWT containing the user's ID (`expiresIn: '7d'`). The frontend sends it in the `Authorization: Bearer <token>` header, and `authMiddleware.js` verifies it before allowing access.
- **Q: How does Kanban drag-and-drop update the database?**  
  **A:** `Kanban.jsx` uses native HTML5 Drag and Drop (`onDragStart`, `onDragOver`, `onDrop`). Dropping a card triggers `PATCH /api/tasks/:id/status` to persist the new column status in MongoDB.
- **Q: Why use `CORS` in Express?**  
  **A:** Because the React frontend runs on port `5173` and the Express backend runs on port `5000` (different origins). `cors` allows the browser to accept API responses from the backend.
