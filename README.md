# LearnHub - Enterprise Content Management System

> A production-grade learning platform with automated publishing, multi-language support, and role-based access control.

![Status](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![Node](https://img.shields.io/badge/Node-20+-green)
![React](https://img.shields.io/badge/React-18+-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791)
![Docker](https://img.shields.io/badge/Docker-Latest-blue)

---

## 🎯 What is LearnHub?

LearnHub is a comprehensive content management platform designed for educational platforms, online courses, and digital content delivery. It solves a critical challenge: **managing complex content hierarchies with automated future-dated releases**.

### Key Capabilities

✨ **Content Hierarchy**: Organize courses into modules and lessons  
⏰ **Scheduled Publishing**: Queue content releases weeks or months ahead  
🌍 **Multi-Language**: Native EN/HI/ES support with per-language assets  
🔐 **Permission System**: Admin, Manager, and Viewer roles  
📱 **Dual APIs**: Internal CMS + External Consumer API  
🚀 **Auto-Scaling**: Worker processes handle thousands of scheduled releases  
📊 **Asset Management**: Mandatory poster/thumbnail validation  

---

## 📋 Table of Contents

- [Quick Start](#quick-start)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [User Roles](#user-roles)
- [Deployment](#deployment)
- [API Reference](#api-reference)
- [Database Schema](#database-schema)
- [Configuration](#configuration)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

---

## 🚀 Quick Start

### Prerequisites

- **Docker Desktop** (running)
- **Git** (for cloning)

### 60-Second Setup

```bash
# 1. Clone repository
git clone <repo-url>
cd learnhub

# 2. Start entire stack
docker compose -f docker-compose.prod.yml up --build -d

# 3. Wait for services (~60 seconds)
docker compose logs -f api

# 4. Access the system
# Dashboard:  http://localhost
# API:        http://localhost:3000
# DB:         localhost:5432
```

### Verify Deployment

```bash
# Check all services are running
docker compose ps

# Expected output:
# NAME        STATUS      PORTS
# api         Up          3000->3000
# frontend    Up          80->80
# db          Up          5432->5432
# scheduler   Up          (background)
```

---

## 🏛️ System Architecture

### Service Components

```
┌─────────────────────────────────────────────────────┐
│                    LEARNHUB PLATFORM                │
├─────────────────────────────────────────────────────┤
│                                                     │
│  ┌──────────────┐  ┌──────────────┐                │
│  │   React SPA  │  │   Nginx      │                │
│  │   (Admin)    │  │   (Static)   │                │
│  └──────┬───────┘  └──────┬───────┘                │
│         │                  │                        │
│         └──────────┬───────┘                        │
│                    │                                │
│            ┌───────▼────────┐                       │
│            │  Express API   │                       │
│            │ (Port 3000)    │                       │
│            └───────┬────────┘                       │
│                    │                                │
│         ┌──────────┴──────────┐                     │
│         │                     │                     │
│    ┌────▼─────┐        ┌──────▼────┐               │
│    │Scheduler │        │PostgreSQL │               │
│    │ (30s)    │        │  (15+)    │               │
│    └──────────┘        └───────────┘               │
│                                                     │
└─────────────────────────────────────────────────────┘
```

### Data Flow

```
Content Editor
    │
    ├─→ Schedule Lesson (2 weeks out)
    │
    └─→ API Save: status=scheduled, publish_at=future
            │
            └─→ Database: lessons table updated
                    │
                    └─→ Scheduler reads every 30 seconds
                            │
                            ├─→ Is publish_at <= NOW()? YES
                            │
                            └─→ UPDATE status = published
                                    │
                                    └─→ Public API shows content
```

---

## 🛠 Technology Stack

### Backend
- **Runtime**: Node.js 20 (LTS)
- **Framework**: Express.js 4.x
- **Database**: PostgreSQL 15
- **ORM**: Knex.js (SQL builder)
- **Auth**: JWT + bcrypt
- **Validation**: Joi/Ajv

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: TailwindCSS 3
- **State**: Zustand
- **Routing**: React Router v6
- **UI Notifications**: React Hot Toast

### DevOps
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx
- **Process Manager**: Node (built-in)

---

## 👥 User Roles

### Role Matrix

| Feature | Admin | Manager | Viewer |
|---------|-------|---------|--------|
| View Courses | ✅ | ✅ | ✅ |
| Create/Edit | ✅ | ✅ | ❌ |
| Publish Content | ✅ | ✅ | ❌ |
| Schedule Release | ✅ | ✅ | ❌ |
| Delete Content | ✅ | ❌ | ❌ |
| Manage Users | ✅ | ❌ | ❌ |

### Default Accounts

```
Role: Content Manager
Email: manager@learnhub.com
Password: secure123
Access: Full content workflow (recommended for testing)

Role: System Admin
Email: sysadmin@learnhub.com
Password: secure123
Access: Complete system control

Role: Preview User
Email: preview@learnhub.com
Password: secure123
Access: View-only interface
```

---

## 📦 Deployment

### Production Deployment

#### Step 1: Configure Environment

Create `.env.production`:
```bash
# Database
DB_HOST=postgres
DB_PORT=5432
DB_NAME=learnhub_prod
DB_USER=postgres
DB_PASSWORD=your_secure_password

# API
NODE_ENV=production
API_PORT=3000
API_URL=https://api.yourdomain.com

# JWT
JWT_SECRET=your_jwt_secret_key_min_32_chars
JWT_EXPIRY=24h

# Scheduler
SCHEDULER_INTERVAL=30000  # milliseconds
```

#### Step 2: Build & Deploy

```bash
# Build images
docker compose -f docker-compose.prod.yml build

# Push to registry (optional)
docker tag learnhub-api:latest your-registry/learnhub-api:latest
docker push your-registry/learnhub-api:latest

# Deploy to production
docker compose -f docker-compose.prod.yml -p learnhub up -d
```

#### Step 3: Verify

```bash
# Check logs
docker compose logs -f api scheduler db

# Run health checks
curl http://localhost:3000/health
curl http://localhost/health
```

### Development Setup

```bash
# Install dependencies
cd server && npm install
cd ../webapp && npm install

# Start dev servers
cd server && npm run dev      # Port 3000
cd webapp && npm run dev      # Port 5173
```

---

## 📡 API Reference

### Authentication

#### Login
```http
POST /api/auth/signin
Content-Type: application/json

{
  "email": "manager@learnhub.com",
  "password": "secure123"
}

Response:
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid",
    "email": "manager@learnhub.com",
    "role": "manager"
  }
}
```

### Public API (No Auth)

#### Get All Courses
```http
GET /api/public/courses?page=1&limit=10&lang=en

Response:
{
  "data": [
    {
      "id": "course-uuid",
      "title": "Web Development 101",
      "summary": "Learn to build modern web applications",
      "language": "en",
      "status": "published",
      "assets": {
        "posters": {
          "portrait": "https://cdn.../poster-p.jpg",
          "landscape": "https://cdn.../poster-l.jpg"
        }
      },
      "modules": [
        {
          "id": "module-uuid",
          "title": "Getting Started",
          "position": 1,
          "lessons": [
            {
              "id": "lesson-uuid",
              "title": "Introduction",
              "position": 1,
              "media_type": "video",
              "status": "published"
            }
          ]
        }
      ]
    }
  ],
  "pagination": {
    "current": 1,
    "total": 42,
    "limit": 10
  }
}
```

#### Get Single Course
```http
GET /api/public/courses/{courseId}?lang=en

Response: Full course object with all modules and lessons
```

### CMS API (Admin/Manager Only)

#### Create Course
```http
POST /api/cms/courses
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Advanced React Patterns",
  "summary": "Deep dive into React architecture",
  "primary_language": "en",
  "supported_languages": ["en", "hi"]
}

Response:
{
  "id": "course-uuid",
  "title": "Advanced React Patterns",
  "status": "draft",
  "created_at": "2026-01-12T10:30:00Z"
}
```

#### Update Course
```http
PATCH /api/cms/courses/{courseId}
Authorization: Bearer {token}

{
  "title": "Updated Title",
  "summary": "Updated summary",
  "tags": ["react", "advanced"]
}
```

#### Create Module
```http
POST /api/cms/courses/{courseId}/modules
Authorization: Bearer {token}

{
  "title": "Module 1: Basics",
  "position": 1
}
```

#### Create Lesson
```http
POST /api/cms/modules/{moduleId}/lessons
Authorization: Bearer {token}

{
  "title": "Lesson 1: Introduction",
  "position": 1,
  "media_type": "video",
  "content_urls": {
    "en": "https://storage.../video-en.mp4"
  }
}
```

#### Schedule Lesson Publishing
```http
PATCH /api/cms/lessons/{lessonId}/publish
Authorization: Bearer {token}

{
  "status": "scheduled",
  "publish_at": "2026-02-01T12:00:00Z"
}

Response:
{
  "id": "lesson-uuid",
  "status": "scheduled",
  "publish_at": "2026-02-01T12:00:00Z",
  "message": "Lesson scheduled for automatic publishing"
}
```

#### Publish Immediately
```http
PATCH /api/cms/lessons/{lessonId}/publish
Authorization: Bearer {token}

{
  "status": "published"
}

Response:
{
  "id": "lesson-uuid",
  "status": "published",
  "published_at": "2026-01-12T10:30:00Z"
}
```

#### Upload Asset
```http
POST /api/cms/courses/{courseId}/assets
Authorization: Bearer {token}
Content-Type: multipart/form-data

- file: <binary image data>
- language: "en"
- variant: "portrait"

Response:
{
  "id": "asset-uuid",
  "url": "https://cdn.learnhub.com/assets/poster-123.jpg",
  "language": "en",
  "variant": "portrait"
}
```

---

## 🗄️ Database Schema

### Courses Table
```sql
CREATE TABLE courses (
  id UUID PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  summary TEXT,
  status VARCHAR(20) DEFAULT 'draft',
  primary_language VARCHAR(10),
  supported_languages TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Modules Table
```sql
CREATE TABLE modules (
  id UUID PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  position INTEGER NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(course_id, position)
);
```

### Lessons Table
```sql
CREATE TABLE lessons (
  id UUID PRIMARY KEY,
  module_id UUID NOT NULL REFERENCES modules(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  position INTEGER NOT NULL,
  status VARCHAR(20) DEFAULT 'draft',
  media_type VARCHAR(50),
  content_urls JSONB,
  publish_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(module_id, position)
);
```

### Course Assets Table
```sql
CREATE TABLE course_assets (
  id UUID PRIMARY KEY,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  language VARCHAR(10),
  variant VARCHAR(50),
  asset_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(course_id, language, variant)
);
```

### Lesson Assets Table
```sql
CREATE TABLE lesson_assets (
  id UUID PRIMARY KEY,
  lesson_id UUID NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  language VARCHAR(10),
  variant VARCHAR(50),
  asset_url TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(lesson_id, language, variant)
);
```

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## ⚙️ Configuration

### Environment Variables

#### API Configuration
```bash
# Server
NODE_ENV=production              # development|staging|production
API_PORT=3000                    # Server port
API_URL=http://localhost:3000    # Public API URL

# Database
DB_HOST=postgres                 # Database hostname
DB_PORT=5432                     # Database port
DB_NAME=learnhub_prod           # Database name
DB_USER=postgres                # Database user
DB_PASSWORD=postgres             # Database password
DB_SSL=false                     # Use SSL for connections
```

#### Security
```bash
JWT_SECRET=your_secret_key_min_32_chars  # Must be 32+ chars
JWT_EXPIRY=24h                           # Token expiry time
REFRESH_TOKEN_EXPIRY=7d                  # Refresh token expiry
BCRYPT_ROUNDS=12                         # Password hashing rounds
```

#### Scheduler
```bash
SCHEDULER_ENABLED=true           # Enable/disable scheduler
SCHEDULER_INTERVAL=30000         # Polling interval (ms)
SCHEDULER_LOCK_TIMEOUT=5000      # Lock timeout (ms)
```

#### Logging
```bash
LOG_LEVEL=info                   # debug|info|warn|error
LOG_FORMAT=json                  # json|text
```

---

## 🔍 Troubleshooting

### Common Issues

#### 1. "Connection refused" to Database

**Problem**: API can't connect to PostgreSQL

**Solution**:
```bash
# Check if DB is running
docker compose ps | grep db

# Check logs
docker compose logs db

# Restart database
docker compose restart db
```

#### 2. Scheduler Not Publishing Content

**Problem**: Lessons remain in "scheduled" status past publish time

**Solution**:
```bash
# Check scheduler logs
docker compose logs scheduler

# Verify database connection
docker compose exec db psql -U postgres -c "SELECT version();"

# Check scheduled lessons
docker compose exec db psql -U postgres -d learnhub_prod \
  -c "SELECT id, status, publish_at FROM lessons WHERE status='scheduled';"

# Restart scheduler
docker compose restart scheduler
```

#### 3. Frontend Shows Blank Page

**Problem**: React app not loading

**Solution**:
```bash
# Check Nginx
docker compose logs frontend

# Check browser console for errors (F12)
# Clear browser cache and reload

# Rebuild frontend
docker compose -f docker-compose.prod.yml build frontend
docker compose up -d frontend
```

#### 4. Authentication Fails

**Problem**: Cannot login with credentials

**Solution**:
```bash
# Check users exist in database
docker compose exec db psql -U postgres -d learnhub_prod \
  -c "SELECT email, role FROM users;"

# Re-run seed
docker compose exec api npm run seed

# Check API logs
docker compose logs api
```

#### 5. Asset Upload Fails

**Problem**: Images won't upload

**Solution**:
```bash
# Check file size limits
# Default: 10MB - adjust in server/.env

# Verify storage path
docker compose exec api ls -la /app/uploads/

# Check permissions
docker compose exec api chmod 755 /app/uploads/
```

---

## 📊 Monitoring & Logs

### View Real-Time Logs

```bash
# All services
docker compose logs -f

# Specific service
docker compose logs -f api
docker compose logs -f scheduler
docker compose logs -f frontend

# Last 50 lines
docker compose logs --tail=50 api

# Timestamp included
docker compose logs -f --timestamps api
```

### Health Checks

```bash
# API Health
curl http://localhost:3000/health

# Database Health
docker compose exec db pg_isready -U postgres

# Scheduler Status
curl http://localhost:3000/admin/scheduler/status
```

### Performance Monitoring

```bash
# Database connections
docker compose exec db psql -U postgres \
  -c "SELECT datname, count(*) FROM pg_stat_activity GROUP BY datname;"

# Slow queries
docker compose exec db psql -U postgres \
  -c "SELECT * FROM pg_stat_statements ORDER BY mean_time DESC LIMIT 10;"
```

---

## 🧹 Maintenance

### Database Backup

```bash
# Create backup
docker compose exec db pg_dump -U postgres learnhub_prod \
  > learnhub_backup_$(date +%Y%m%d).sql

# Restore from backup
docker compose exec -T db psql -U postgres learnhub_prod \
  < learnhub_backup_20260112.sql
```

### Clean Up

```bash
# Remove unused images
docker image prune -a

# Remove stopped containers
docker container prune

# Remove volumes (WARNING: deletes data)
docker volume prune
```

### Reset Environment

```bash
# Stop and remove everything
docker compose down

# Remove persistent volumes
docker compose down -v

# Fresh start
docker compose -f docker-compose.prod.yml up --build -d
```

---

## 🤝 Contributing

### Development Workflow

1. **Fork** the repository
2. **Create** feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** changes: `git commit -m 'Add amazing feature'`
4. **Push** to branch: `git push origin feature/amazing-feature`
5. **Open** Pull Request

### Code Standards

- Follow ESLint config in project
- Write tests for new features
- Update documentation
- Ensure all tests pass: `npm test`

### Git Commit Convention

```
feat:    New feature
fix:     Bug fix
docs:    Documentation changes
style:   Code style changes
refactor: Code refactoring
test:    Test additions
chore:   Dependency updates
```

---

## 📝 License

This project is licensed under the MIT License - see [LICENSE](LICENSE) file for details.

---

## 🆘 Support

### Getting Help

- **Documentation**: Check [docs/](docs/) folder
- **Issues**: Report bugs on [GitHub Issues](https://github.com/yourusername/learnhub/issues)
- **Discussions**: Join community discussions
- **Email**: support@learnhub.com

### Resources

- [API Documentation](docs/API.md)
- [Architecture Guide](docs/ARCHITECTURE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)
- [Contributing Guidelines](CONTRIBUTING.md)

---

## 🎉 Acknowledgments

Built with ❤️ using:
- React & Express communities
- PostgreSQL documentation
- Docker ecosystem

---

**Made with ❤️ for educators and learners worldwide**

*Last Updated: January 12, 2026*
