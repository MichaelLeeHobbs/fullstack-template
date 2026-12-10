# Development Environment

## Overview

This document describes how to set up and run the development environment locally.

---

## Prerequisites

| Tool           | Version | Installation                                                  |
|----------------|---------|---------------------------------------------------------------|
| Node.js        | 24+     | [nodejs.org](https://nodejs.org/) or nvm                      |
| pnpm           | 12+     | `npm install -g pnpm`                                         |
| Docker Desktop | Latest  | [docker.com](https://www.docker.com/products/docker-desktop/) |
| Git            | Latest  | [git-scm.com](https://git-scm.com/)                           |

### Verify Installation

```powershell
node --version    # Should be 24+
pnpm --version    # Should be 12+
docker --version  # Should show Docker version
```

---

## Quick Start

```powershell
# 1. Clone the repository
git clone <repository-url>
cd fullstack-template

# 2. Copy environment file
cp .env.example .env

# 3. Start Docker services
docker compose up -d

# 4. Install dependencies
pnpm install

# 5. Run database migrations
pnpm db:migrate

# 6. Start development servers
pnpm dev
```

---

## Docker Services

### Starting Services

```powershell
# Start all services in background
docker compose up -d

# View running containers
docker compose ps

# View logs
docker compose logs -f
```

### Stopping Services

```powershell
# Stop services (keep data)
docker compose down

# Stop and delete all data
docker compose down -v
```

### Services Reference

| Service | Container | Port | Purpose |
|---------|-----------|------|---------|
| PostgreSQL | app-db | 5432 | Database |
| RustFS | app-s3 | 9000 (S3), 9001 (Console) | S3-compatible storage |

---

## Database

### Connection

- **Host**: localhost
- **Port**: 5432
- **Database**: app
- **User**: app
- **Password**: app_dev

### Connection String

```
postgresql://app:app_dev@localhost:5432/app
```

### Common Commands

```powershell
# Connect to database
docker exec -it app-db psql -U app -d app

# Generate migration after schema change
pnpm db:generate

# Apply migrations
pnpm db:migrate

# Open Drizzle Studio (GUI)
pnpm db:studio
```

### Pool Configuration

The application uses `pg.Pool` with explicit connection pool settings:

| Setting | Default | Description |
|---------|---------|-------------|
| `max` | 20 | Maximum connections in the pool |
| `idleTimeoutMillis` | 30000 | Close idle connections after 30s |
| `connectionTimeoutMillis` | 5000 | Fail if no connection available within 5s |

Docker PostgreSQL defaults to `max_connections = 100`. With `max: 20`, you can run up to 5 app instances against one database.

**Production tuning:** Set `max` to `(num_cores * 2) + effective_spindle_count` (typically 5-10 for most workloads). More connections does not mean better performance — each connection consumes ~10MB of PostgreSQL memory.

**Monitoring:** The pool exposes counters for debugging:
- `pool.totalCount` — total connections (active + idle)
- `pool.idleCount` — connections available for use
- `pool.waitingCount` — queued requests waiting for a connection (should be 0)

---

## RustFS (S3-Compatible Storage)

The `s3` service runs RustFS, pinned by tag and digest in `docker-compose.yml`. The one-shot `s3-init` service creates the `app-assets` bucket once `s3` is healthy, then exits with code 0; `docker compose ps -a` shows it as `Exited (0)`.

### Console Access

- **URL**: http://localhost:9001/rustfs/console/
- **Access key**: app
- **Secret key**: app_dev_password

### SDK Configuration

RustFS is S3-compatible. Use AWS SDK with custom endpoint:

```typescript
import { S3Client } from '@aws-sdk/client-s3';

const s3 = new S3Client({
  endpoint: 'http://localhost:9000',
  region: 'us-east-1',
  credentials: {
    accessKeyId: 'app',
    secretAccessKey: 'app_dev_password',
  },
  forcePathStyle: true, // RustFS serves buckets by path, not by bucket subdomain
});
```

---

## Development Servers

### Start All

```powershell
pnpm dev
```

This starts both API and Web servers in parallel.

### Start Individually

```powershell
# API only (port 3000)
pnpm dev:api

# Web only (port 5173)
pnpm dev:web
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:3000 |
| API Health | http://localhost:3000/health |
| Drizzle Studio | http://localhost:4983 |
| RustFS Console | http://localhost:9001/rustfs/console/ |

---

## Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
# Application
NODE_ENV=development
PORT=3000

# Database
DATABASE_URL=postgresql://app:app_dev@localhost:5432/app

# Auth
JWT_SECRET=your-development-secret-key-minimum-32-characters
JWT_EXPIRES_IN=7d

# Logging
LOG_LEVEL=debug

# S3 (RustFS)
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=app
S3_SECRET_KEY=app_dev_password
S3_BUCKET=app-assets
S3_REGION=us-east-1
```

---

## Common Tasks

### Reset Database

```powershell
# Delete all data and recreate
docker compose down -v
docker compose up -d
pnpm db:migrate
```

### Clear Node Modules

```powershell
# Remove all node_modules
pnpm clean
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules

# Reinstall
pnpm install
```

### Run E2E Tests

```powershell
# Requires Docker running (pnpm docker:up)
pnpm test:e2e            # Headless (uses ports 3100/5174 to avoid conflicts)
pnpm test:e2e:headed     # With visible browser
pnpm test:e2e:ui         # Playwright interactive UI mode

# Install Playwright browsers (first time only)
pnpm --filter e2e install-browsers
```

### Update Dependencies

```powershell
# Check for updates
pnpm outdated

# Update all (be careful)
pnpm update
```

---

## IDE Setup

### VS Code Extensions

- ESLint
- Prettier
- TypeScript Vue Plugin (Volar)
- Prisma (for .prisma file highlighting, works for Drizzle too)

### WebStorm

- Enable ESLint integration
- Enable Prettier on save
- Configure Node.js interpreter

---

## Troubleshooting

### Port Already in Use

```powershell
# Find process using port
netstat -ano | findstr :5432

# Kill process
taskkill /PID <PID> /F
```

### Docker Issues

```powershell
# Restart Docker Desktop
# Then restart containers
docker compose down
docker compose up -d
```

### Database Connection Failed

1. Ensure Docker is running
2. Check container is healthy: `docker compose ps`
3. Check logs: `docker compose logs db`
4. Verify DATABASE_URL in .env

### S3 (RustFS) Not Accessible

1. Check health and logs: `docker compose ps -a s3 s3-init`, `docker compose logs s3 s3-init`
2. Ensure ports 9000 and 9001 are free
3. Try restarting: `docker compose restart s3`, then `docker compose up -d s3-init` to recreate the bucket

### Node Modules Issues

```powershell
# Nuclear option - delete everything and reinstall
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
rm -rf pnpm-lock.yaml
pnpm install
```

---

## Windows-Specific Notes

### Line Endings

Git may convert line endings. Configure:

```powershell
git config core.autocrlf false
```

### Path Length

Enable long paths if you encounter issues:

```powershell
# Run as Administrator
New-ItemProperty -Path "HKLM:\SYSTEM\CurrentControlSet\Control\FileSystem" -Name "LongPathsEnabled" -Value 1 -PropertyType DWORD -Force
```

### PowerShell Execution Policy

If scripts won't run:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

