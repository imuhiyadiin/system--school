# School Management System

This is a production-ready, full-stack School Management System with a Node.js + Express.js + Prisma ORM + PostgreSQL MVC backend and a Next.js App Router + Tailwind CSS + Shadcn UI frontend.

## Project Structure

```text
├── backend/                  # Node.js + Express.js API
│   ├── prisma/               # Prisma Database Schema and Seeding
│   └── src/                  # MVC Source Code
│       ├── config/           # Database configuration
│       ├── controllers/      # Route controllers
│       ├── middleware/       # Express middlewares (Auth, Roles, Validation)
│       ├── models/           # Zod Validation schemas
│       ├── routes/           # Router groups
│       ├── services/         # Business logic layer
│       └── utils/            # Bcrypt, JWT, and Logger utilities
└── frontend/                 # Next.js App Router UI
```

---

## Getting Started

### Prerequisites
- Node.js (v18+)
- NPM
- A running PostgreSQL Database instance (or a PostgreSQL connection string from Supabase, Neon, etc.)

---

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Configure environment variables in `backend/.env`:
   - Set `DATABASE_URL` to your PostgreSQL database connection string.
   - Modify `JWT_SECRET` for security if needed.

3. Run migrations to create the database tables:
   ```bash
   npx prisma migrate dev --name init
   ```

4. Seed the database with sample Admin and Student accounts:
   ```bash
   npm run db:seed
   ```
   *This creates:*
   - **Admin Account**: Username `admin` | Password `password123`
   - **Student Account 1**: Username `student1` | Password `password123`
   - **Student Account 2**: Username `student2` | Password `password123`

5. Start the backend development server:
   ```bash
   npm run dev
   ```
   *The server runs at `http://localhost:5000/`.*

---

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Start the Next.js development server:
   ```bash
   npm run dev
   ```
   *The UI is available at `http://localhost:3000/`.*
"# system--school" 
