
# 🚀 AI Task Manager – Serverless Backend (Cloudflare Stack)

A production-ready REST API built using Cloudflare Workers, D1 Database, KV storage, and Workers AI.

Deployed globally using Cloudflare’s edge network.

---

## 🌍 Live API

https://ai-task-manager.ai-task-manager-vaibhav.workers.dev

---

## 🏗 Architecture Overview

This project follows a modular, serverless architecture:

- **Cloudflare Workers** → Stateless REST API layer
- **D1 Database (SQLite)** → Persistent relational storage
- **KV Namespace** → Low-latency preference storage
- **Workers AI (Llama 3)** → AI-powered task suggestions
- **TypeScript** → Type-safe backend logic

## 🧩 Design Decisions

- Workers used for stateless edge API execution
- D1 used for structured relational storage
- KV used for low-latency preference caching
- Workers AI used for intelligent task suggestions
- Parameter binding prevents SQL injection
Designed for scalability, security, and edge performance.

---

## ⚙️ Core Features

### 🗄 Task Management (CRUD)
- Create tasks
- Retrieve all tasks
- Retrieve task by ID
- Update task title
- Toggle task status (pending/completed)
- Delete tasks

### 📊 Advanced Querying
- Pagination (`page`, `limit`)
- Filtering by status
- Search by title (LIKE query)
- Sorting (ASC/DESC)
- Total record & page metadata returned

### ⚡ KV Integration
Stores user preferences such as:
- Page size
- Sorting preference

Endpoints:
- `POST /preferences`
- `GET /preferences`

### 🌐 Frontend Interface

This project includes a simple frontend login page built using plain HTML, CSS, and JavaScript.

Features:
- Username-based login (stored in browser localStorage)
- Task dashboard UI
- Create / Toggle / Delete tasks from UI
- AI suggestion button integration
- Connected directly to deployed REST API

Note:
This login system is intentionally lightweight and client-side (localStorage-based) for demonstration purposes. It is not a full authentication system with JWT or sessions.


### 🤖 AI Integration
Generates intelligent productivity suggestions.

Endpoint:
POST /ai/suggest

Body:
{
  "prompt": "Suggest productive tasks for a Computer Science student"
}

Response:
{
  "suggestion": "AI-generated task suggestions..."
}

Model Used:
@cf/meta/llama-3-8b-instruct
---

## 📡 API Endpoints

### GET /tasks
Supports:
- page
- limit
- status
- search
- sort

Example:
GET /tasks?page=1&limit=5&sort=asc

---

### GET /tasks/:id
Retrieve single task

---

### POST /tasks
Create new task

---

### PUT /tasks/:id
Update task title

---

### PATCH /tasks/:id
Toggle task status

---

### DELETE /tasks/:id
Delete task

---

## 🔐 Security

- Parameter binding used for all SQL queries
- Prevents SQL injection
- Structured JSON responses
- Proper HTTP status codes
- Production database binding

---

## 🚀 Deployment

Deployed using Wrangler CLI:

npx wrangler deploy

Hosted globally on Cloudflare Edge Network.

---

## 👨‍💻 Author

Vaibhav Gowda T
