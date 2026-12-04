# Synthia - AI Chat Bot

A full-stack real-time AI chatbot built with React, TypeScript, Tailwind CSS, Node.js, Express, Socket.IO, MongoDB Atlas, and Google Gemini.

---

## Features

- **User Authentication:** Sign up and log in with JWT authentication (`bcryptjs` + `jsonwebtoken`).
- **Real-Time Token Streaming:** Live token-by-token AI responses via Socket.IO without page refreshes.
- **Chat History & Categories:** Conversations persisted in MongoDB Atlas with categories (`General`, `Casual`, `Professional`, `Creative`, `Coding`) and sidebar filtering.
- **Personalization:** Light/Dark mode toggle, custom chatbot name, and thumbs up/down ratings on AI responses.
- **Security & Performance:** Zod request validation, rate limiting (`express-rate-limit`), CORS, compound database indexes, and in-memory caching for repeated first-turn queries.

---

## Tech Stack

- **Frontend (`Client/`):** React 19, TypeScript, Vite, Tailwind CSS v4, Axios, Socket.IO Client, Lucide Icons
- **Backend (`Server/`):** Node.js, Express, TypeScript, Socket.IO, Mongoose, Zod, Google Gemini (`@google/generative-ai`)
- **Database:** MongoDB Atlas

---

## Project Structure

```text
Synthia/
├── Client/                 # React + TypeScript + Tailwind CSS frontend
│   ├── public/
│   ├── src/
│   │   ├── components/     # ChatBubble, Sidebar, ThemeToggle, SettingsModal, Inputs, Layouts
│   │   ├── context/        # UserContext, ThemeContext
│   │   ├── pages/          # Login, SignUp, Chat
│   │   ├── types/          # TypeScript interfaces
│   │   └── utils/          # axiosInstance, apiPaths, helper
│   └── vercel.json         # SPA rewrite rules for Vercel
│
└── Server/                 # Node.js + Express + Socket.IO backend
    ├── src/
    │   ├── config/         # MongoDB connection
    │   ├── controllers/    # authController, conversationController, chatController
    │   ├── middleware/     # authMiddleware, validateMiddleware, rateLimiter, errorMiddleware
    │   ├── models/         # User, Conversation, Message schemas
    │   ├── routes/         # authRoutes, conversationRoutes, chatRoutes
    │   ├── services/       # geminiService
    │   ├── socket/         # chatSocket (Socket.IO real-time streaming)
    │   └── utils/          # responseCache
    └── .env.example        # Environment variable template
```

---

## Local Setup

### 1. Backend (`Server/`)
```bash
cd Server
npm install
```
Create `Server/.env` based on [`Server/.env.example`](Server/.env.example):
```env
PORT=5000
CLIENT_URL=http://localhost:5173
MONGO_URI=your_mongodb_atlas_uri
JWT_SECRET=your_jwt_secret
GEMINI_API_KEY=your_gemini_api_key
```
Run the development server:
```bash
npm run dev
```

### 2. Frontend (`Client/`)
```bash
cd Client
npm install
npm run dev
```
Open `http://localhost:5173`.

---

## API Reference

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register a new user (`fullName`, `email`, `password`)
- `POST /api/auth/login` — Log in and receive a JWT (`email`, `password`)
- `GET /api/auth/me` — Get current authenticated user profile
- `PATCH /api/auth/preferences` — Update `theme` (`light` | `dark`) and `botName`

### Conversations (`/api/conversations`) *(Protected)*
- `GET /api/conversations` — List user's conversations
- `POST /api/conversations` — Create a new conversation
- `GET /api/conversations/:id/messages` — Fetch messages in a conversation
- `PATCH /api/conversations/:id` — Rename, pin, or update category
- `DELETE /api/conversations/:id` — Delete a conversation and its messages

### Chat (`/api/chat`) *(Protected)*
- `POST /api/chat/message` — Send a message via REST and receive AI reply
- `PATCH /api/chat/messages/:id/rating` — Rate an AI response (`1`, `-1`, or `0`)

### WebSocket Events (Socket.IO)
- **Client → Server:** `send_message` (`{ message, conversationId?, category? }`)
- **Server → Client:** `chat_started`, `stream_chunk`, `stream_end`, `chat_error`

### Health
- `GET /api/health` — Server status check

---

## Deployment Guide

### 1. MongoDB Atlas (Production)
1. In MongoDB Atlas, go to **Network Access** → **Add IP Address** → allow access from anywhere (`0.0.0.0/0`) so Render can connect.
2. Copy your connection string (`mongodb+srv://...`) with the database name included (e.g. `/synthia`).

### 2. Backend on Render
1. Push your code to GitHub.
2. On [Render](https://render.com), click **New +** → **Web Service** and connect your GitHub repository.
3. Configure:
   - **Root Directory:** `Server`
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
4. Add **Environment Variables**:
   - `MONGO_URI`: Your MongoDB Atlas connection string
   - `JWT_SECRET`: A strong random secret string
   - `GEMINI_API_KEY`: Your Google Gemini API key
   - `CLIENT_URL`: Your Vercel frontend URL (e.g., `https://your-app.vercel.app` — update this after deploying Vercel)
5. Deploy and copy your Render backend URL (e.g., `https://synthia-api.onrender.com`).

### 3. Frontend on Vercel
1. On [Vercel](https://vercel.com), click **Add New...** → **Project** and import your GitHub repository.
2. Configure:
   - **Root Directory:** `Client`
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Add **Environment Variable**:
   - `VITE_API_URL`: Your Render backend URL (e.g., `https://synthia-api.onrender.com`, no trailing slash)
4. Deploy! [`Client/vercel.json`](Client/vercel.json) handles SPA routing for `/login`, `/signup`, and `/chat`.
5. Go back to Render and make sure `CLIENT_URL` matches your exact Vercel URL, then redeploy Render if needed.

---

## Future Plans
- Admin Dashboard & Analytics (Day 11)
- Multilingual translation support
- Voice input & text-to-speech responses
- File / image upload support in chat
