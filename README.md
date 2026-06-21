# GoalFlow — Goal & Habit Tracking Platform

A modern, production-ready full-stack web application for tracking goals, building habits, logging daily attendance, and visualizing progress with interactive analytics dashboards.

![GoalFlow](https://img.shields.io/badge/GoalFlow-v1.0.0-6366f1?style=for-the-badge)
![Java](https://img.shields.io/badge/Java-21-orange?style=flat-square)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-green?style=flat-square)
![Angular](https://img.shields.io/badge/Angular-19-red?style=flat-square)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Neon-blue?style=flat-square)

---

## Features

- **User Authentication** — JWT-based registration, login, refresh tokens
- **Goal Management** — Create goals with immutable durations, status tracking
- **Habit Tracking** — Add habits with frequency configs, one-time edit rule
- **Daily Logging** — Log habit attendance (✓ / ✗) per day
- **Analytics Dashboard** — Per-goal dashboards with:
  - Overall progress gauge
  - Habit comparison bar chart
  - Weekly completion trend line chart
  - GitHub-style activity heatmap
  - Streak analytics (current, longest, average)
- **Notifications** — In-app notification system
- **Cloud Ready** — Render Blueprint for one-click deployment

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA |
| Database | PostgreSQL (Neon Cloud), Hibernate ORM |
| Auth | JWT (jjwt 0.12.6), BCrypt |
| Frontend | Angular 19, Angular Material, Chart.js |
| API Docs | SpringDoc OpenAPI (Swagger) |
| Build | Maven 3.9+ |
| Deploy | Render (Blueprint), Docker, Nginx |

---

## Quick Start

### Prerequisites

- Java 21+
- Node.js 20+
- PostgreSQL (local or [Neon](https://neon.tech) cloud)
- Maven 3.9+

### Option 1: Deploy to Render (Recommended)

1. Push this repository to GitHub
2. Go to [Render Dashboard](https://dashboard.render.com) → **New** → **Blueprint**
3. Select your repository — Render auto-detects `render.yaml`
4. Set the `DB_PASSWORD` secret when prompted
5. Click **Apply** — both services deploy automatically

| Service | URL |
|---------|-----|
| Frontend | `https://goalflow-frontend.onrender.com` |
| Backend API | `https://goalflow-backend.onrender.com` |
| Swagger | `https://goalflow-backend.onrender.com/swagger-ui.html` |

### Option 2: Local Development

**1. Start PostgreSQL**
```bash
# Create database (if running locally)
psql -U postgres -c "CREATE DATABASE IF NOT EXISTS goalTracker;"
```

**2. Start Backend**
```bash
cd goalflow-backend
mvn spring-boot:run
```

**3. Start Frontend**
```bash
cd goalflow-frontend
npm install
npm run dev
```

| Service | URL |
|---------|-----|
| Frontend | `http://localhost:4200` |
| Backend API | `http://localhost:8080` |
| Swagger | `http://localhost:8080/swagger-ui.html` |

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh access token |
| PUT | `/api/auth/password` | Change password |
| GET | `/api/auth/profile` | Get user profile |

### Goals
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals` | List goals (paginated, filterable) |
| POST | `/api/goals` | Create goal |
| GET | `/api/goals/{id}` | Get goal details |
| PUT | `/api/goals/{id}` | Update goal |
| DELETE | `/api/goals/{id}` | Delete goal |
| PUT | `/api/goals/{id}/archive` | Archive goal |

### Habits
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/goals/{goalId}/habits` | List habits for a goal |
| POST | `/api/habits` | Create habit |
| GET | `/api/habits/{id}` | Get habit details |
| PUT | `/api/habits/{id}` | Edit habit (one-time only) |
| DELETE | `/api/habits/{id}` | Delete habit |
| POST | `/api/habits/{id}/log` | Log daily attendance |
| GET | `/api/habits/{id}/logs` | Get habit logs (paginated) |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/{goalId}` | Get goal dashboard analytics |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| GET | `/api/notifications/unread-count` | Get unread count |
| PUT | `/api/notifications/{id}/read` | Mark as read |
| PUT | `/api/notifications/read-all` | Mark all as read |

---

## Deployment Architecture

```
                    ┌─────────────────────┐
                    │   Neon PostgreSQL    │
                    │   (Cloud Database)  │
                    └─────────┬───────────┘
                              │ JDBC + SSL
                    ┌─────────┴───────────┐
                    │   Render Web Service │
                    │   (Spring Boot API)  │
                    └─────────┬───────────┘
                              │ HTTPS API
                    ┌─────────┴───────────┐
                    │  Render Static Site  │
                    │  (Angular Frontend)  │
                    └─────────────────────┘
```

---

## Project Structure

```
GoalTracker/
├── goalflow-backend/
│   ├── src/main/java/com/goalflow/
│   │   ├── config/          # Security, CORS, Web config
│   │   ├── controller/      # REST controllers
│   │   ├── dto/             # Request/Response DTOs
│   │   ├── entity/          # JPA entities
│   │   ├── enums/           # Enums
│   │   ├── exception/       # Global exception handling
│   │   ├── repository/      # Spring Data repositories
│   │   ├── security/        # JWT, auth filter, user details
│   │   └── service/         # Business logic & analytics
│   ├── Dockerfile
│   └── pom.xml
│
├── goalflow-frontend/
│   ├── src/app/
│   │   ├── auth/            # Login, Register
│   │   ├── core/            # Services, guards, interceptors
│   │   ├── dashboard/       # Analytics dashboard
│   │   ├── goals/           # Goal CRUD pages
│   │   ├── habits/          # Habit management
│   │   └── shared/          # Navbar, shared components
│   ├── Dockerfile
│   └── nginx.conf
│
├── render.yaml              # Render Blueprint (one-click deploy)
└── README.md
```

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DB_HOST` | PostgreSQL host | Neon cloud host |
| `DB_NAME` | Database name | `neondb` |
| `DB_USER` | Database user | `neondb_owner` |
| `DB_PASSWORD` | Database password | *(secret)* |
| `JWT_SECRET` | JWT signing key | Auto-generated on Render |
| `CORS_ORIGINS` | Allowed CORS origins | Frontend URL |
| `SERVER_PORT` | Backend server port | `8080` |
| `LOG_LEVEL` | Application log level | `DEBUG` |

---

## Business Rules

1. **Goal Duration** — Configured once during creation; cannot be modified after
2. **Habit Edit** — Each habit can be edited exactly once (`editableCount = 1 → 0`)
3. **Goal Status** — `NOT_STARTED` → `IN_PROGRESS` (auto when first habit added) → `COMPLETED` / `ARCHIVED`
4. **Attendance** — One log per habit per day (upsert behavior)

---

## License

This project is for personal/educational use.
