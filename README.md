Kanban Board Application
A real-time collaborative Kanban board built with React, Node.js, Express, Socket.IO, Supabase (PostgreSQL), and Upstash Redis.
Setup

Clone the repo: git clone <repo-url>
Install dependencies:
Backend: cd backend && npm install
Frontend: cd frontend && npm install


Set up environment variables:
Backend: Copy backend/.env.example to backend/.env and fill in values.
Frontend: Create frontend/.env.production with REACT_APP_API_URL.


Run locally:
Backend: cd backend && npm start
Frontend: cd frontend && npm start



Deployment on Render

Push to GitHub.
In Render dashboard, create a new Blueprint and link to your repo.
Set backend environment variables in Render (DATABASE_URL, REDIS_URL, etc.).
Deploy automatically via render.yaml.

Features

CRUD for boards, columns, cards
Real-time sync with WebSockets
Presence indicators
In-app notifications
Optimistic UI with conflict resolution
Drag-and-drop with react-beautiful-dnd
Tailwind CSS for UI/UX
