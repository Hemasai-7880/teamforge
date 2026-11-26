# TeamForge — Student Project Collaboration Platform

TeamForge is a modern SaaS-style collaboration platform built to help college students manage academic projects, coordinate team members, assign tasks, share files, track deadlines, and monitor project progress.

---

## Technology Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, React Router DOM v7, Axios, Lucide React icons
- **Backend**: Node.js, Express.js (v5), MongoDB, Mongoose, JWT authentication, bcryptjs, Morgan
- **Architecture**: Modular MVC architecture with separated controllers, models, routes, and middleware

---

## Project Structure

```
TeamForge/
  client/
    dist/               # Production build assets
    public/             # Static public assets
    src/
      assets/           # Icons and images
      components/       # Reusable UI components
      context/          # State and Auth context providers
      layouts/          # Navbar.jsx, Footer.jsx
      pages/            # LandingPage.jsx, LoginPage.jsx, RegisterPage.jsx
      services/         # api.js (Axios instance with JWT interceptors)
      App.jsx           # Application routing layout
      index.css         # Tailwind styles & theme variables
      main.jsx          # React DOM entry point
    index.html
    package.json
    vite.config.js
  server/
    config/             # db.js (Mongoose database connection handler)
    controllers/        # Route controllers
    middleware/         # Auth, validation and error handling middlewares
    models/             # Mongoose schemas (User, Project, Team, Task)
    routes/             # Express API routes
    .env                # Environment configuration
    .env.example        # Environment template
    package.json
    server.js           # Main Express server entry point
  README.md
```

---

## Getting Started

### 1. Prerequisites
- **Node.js**: v18+ (verified on Node.js v24)
- **MongoDB**: Local MongoDB daemon or free MongoDB Atlas URI

### 2. Backend Setup & Run
Open a terminal in `TeamForge/server`:
```bash
cd server
npm install
npm run dev
# or: node server.js
```
The server will start at `http://localhost:5000`.
- Health check API: `http://localhost:5000/api/health`

### 3. Frontend Setup & Run
Open a separate terminal in `TeamForge/client`:
```bash
cd client
npm install
npm run dev
```
The client will start at `http://localhost:5173`.
- Production build: `npm run build`

---

## Development Roadmap

- [x] **Phase 1: Project Setup & Responsive Landing Page** (Completed)
- [ ] **Phase 2: Registration, Login & JWT Authentication** (Next)
- [ ] **Phase 3: Dashboard & Project Management**
- [ ] **Phase 4: Team Management & Invitations**
- [ ] **Phase 5: Task Management & Agile Kanban Board**
- [ ] **Phase 6: Student Profile Management & Activity Logs**
