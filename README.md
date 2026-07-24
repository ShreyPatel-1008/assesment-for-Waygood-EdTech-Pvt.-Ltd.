# EduPath Task Processor

## Project Overview
The EduPath Task Processor is an asynchronous task execution platform designed to handle heavy string manipulation operations in the background. It utilizes a Next.js frontend to securely interact with a Node.js API, which pushes jobs onto a Redis queue for processing by a scalable Python worker. The system is designed for high availability and leverages a GitOps deployment model to run efficiently on Kubernetes.

## Tech Stack

| Component | Technology | Description |
|-----------|-----------|-------------|
| **Frontend** | Next.js (App Router), React, Tailwind CSS | Server-rendered UI using HTTP-only cookies and Server Actions. |
| **Backend** | Node.js, Express, Mongoose | RESTful API managing user auth and task orchestration. |
| **Worker** | Python, pymongo, redis | Headless background service processing tasks from the queue. |
| **Database** | MongoDB | Persistent storage for users, tasks, and execution logs. |
| **Message Broker** | Redis | In-memory data structure store used for task queuing (BRPOP). |
| **Infrastructure** | Docker, Kubernetes, Argo CD | Containerization and GitOps deployment orchestration. |

## Local Setup (Docker Compose)

The easiest way to run the entire stack locally is using Docker Compose.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/your-username/task-processing-app.git
   cd task-processing-app
   ```

2. **Configure Environment Variables:**
   Copy the example environment file and update any necessary values (by default, the docker-compose setup handles most networking automatically).
   ```bash
   cp .env.example .env
   ```

3. **Start the Stack:**
   ```bash
   docker-compose up --build
   ```
   *The frontend will be available at http://localhost:3000.*

---

## Local Development (Running Individually)

If you wish to run services outside of Docker for development, ensure you have MongoDB and Redis running locally.

### Frontend
```bash
cd frontend
npm install
npm run dev
# Starts on http://localhost:3000
```

### Backend
```bash
cd backend
npm install
npm run dev
# Starts on http://localhost:3001
```

### Worker
```bash
cd worker
python -m venv venv
# Windows: .\venv\Scripts\activate | Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
python worker.py
```

---

## API Documentation

### Auth Endpoints
- `POST /api/auth/signup`
  - **Body**: `{ "email": "test@example.com", "password": "pass" }`
  - **Response**: `{ "token": "jwt_string" }`
- `POST /api/auth/login`
  - **Body**: `{ "email": "test@example.com", "password": "pass" }`
  - **Response**: `{ "token": "jwt_string" }`

### Task Endpoints
*All task endpoints require the `x-auth-token` header containing a valid JWT.*

- `POST /api/tasks`
  - **Body**: `{ "title": "My Task", "operation": "uppercase", "inputText": "hello" }`
  - **Response**: `{ "_id": "...", "status": "Pending", ... }`
- `GET /api/tasks`
  - **Response**: Array of task objects belonging to the user.
- `GET /api/tasks/:id`
  - **Response**: Single task object detailing status, logs, and result.

---

## Infrastructure & GitOps

This repository is strictly for application code. All deployment configurations and Kubernetes manifests live in the dedicated **[Infra Repository](https://github.com/your-username/your-infra-repo)**. 

### How GitOps Works
Deployment is entirely automated via **Argo CD**. When code is merged to the `main` branch of this app repo, a GitHub Actions CI/CD pipeline automatically builds the Docker images, tags them, and pushes a commit to the Infra repository updating the deployment manifests. Argo CD detects this drift and automatically syncs the live cluster to match the new desired state.

## Architecture Documentation
For a deep dive into the system design, queue mechanics, and deployment topology, please refer to the [Architecture Document](ARCHITECTURE.md).
