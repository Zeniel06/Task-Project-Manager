# Task & Project Manager

A full-stack **Task & Project Manager** app: **Spring Boot** REST API (OOP, JPA, H2) + **React** (TypeScript, Vite) frontend.

## Features

- **Projects**: Create, list, view. Each project has an owner (user) and tasks.
- **Tasks**: Create, list, view, update status. Tasks belong to a project and can have an assignee and comments.
- **Comments**: Add comments to tasks. Each comment has an author.
- **Users**: List users; used as project owners, task assignees, and comment authors.

## Project structure

```
JavaProject/
├── backend/          # Spring Boot 3.2, Java 17
│   └── src/main/java/com/taskmanager/
│       ├── entity/   # User, Project, Task, Comment
│       ├── repository/
│       ├── dto/
│       ├── service/
│       ├── controller/
│       ├── config/   # CORS, DataLoader seed)
│       └── exception/
├── frontend/         # React 18, TypeScript, Vite
│   └── src/
│       ├── api.ts    # REST client
│       ├── types.ts
│       ├── pages/    # ProjectList, ProjectDetail, TaskDetail
│       └── components/
└── README.md
```

## Prerequisites

- **Java 17+** (no Maven install needed — the project includes the Maven Wrapper)
- **Node.js 18+** and **npm**

## Run the backend

**No Maven install needed.** The project includes a Maven Wrapper that downloads Maven on first use.

```bash
cd backend
mvnw.cmd spring-boot:run
```

On first run, the wrapper downloads Maven (requires internet), then starts the app.

- **Unix/macOS / Git Bash**: use `./mvnw spring-boot:run` (you’ll need a Unix `mvnw` script; the repo includes only `mvnw.cmd` for Windows).
- **If the download fails** (e.g. proxy/firewall): run `powershell -ExecutionPolicy Bypass -File .mvn\wrapper\download-maven.ps1` from `backend`, or install Maven and use `mvn spring-boot:run`.

- API: **http://localhost:8080**
- H2 console: **http://localhost:8080/h2-console** (JDBC URL: `jdbc:h2:mem:taskmanager`)

On startup, seed data creates 2 users (Alice, Bob), 2 projects, and 3 tasks.

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

- App: **http://localhost:5173**

The Vite dev server proxies `/api` to `http://localhost:8080`, so the React app talks to the Spring Boot API.

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users` | List users |
| POST | `/api/users` | Create user |
| GET | `/api/users/{id}` | Get user |
| GET | `/api/projects` | List projects (optional `?ownerId=`) |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/{id}` | Get project with tasks |
| GET | `/api/projects/{id}/tasks` | List tasks (optional `?status=`) |
| GET | `/api/tasks?projectId=` | List tasks by project |
| POST | `/api/tasks` | Create task |
| GET | `/api/tasks/{id}` | Get task with comments |
| PATCH | `/api/tasks/{id}/status` | Update task status |
| PATCH | `/api/tasks/{id}` | Update task |
| GET | `/api/tasks/{taskId}/comments` | List comments |
| POST | `/api/tasks/{taskId}/comments` | Add comment |

## Build for production

**Backend:**

```bash
cd backend
mvnw.cmd clean package -DskipTests
java -jar target/task-manager-api-1.0.0.jar
```

**Frontend:**

```bash
cd frontend
npm run build
```

Then serve the `frontend/dist` folder with any static server. Point it to your deployed API (e.g. via env or config) instead of `localhost:8080` if needed.
