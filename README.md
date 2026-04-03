# Admin Management Monorepo

A role-based admin management application built with:

- **Monorepo**: pnpm workspace + Turborepo
- **Database**: SQLite (stored in `apps/server/data/`)
- **apps/server**: NestJS backend (port 3001)
- **apps/web**: Next.js admin dashboard (port 3000)
- **apps/client**: Tauri desktop client
- **packages/shared**: Shared types, constants, and utilities

## Features

- **Authentication**: JWT + Refresh tokens
- **RBAC**: Role-based access control (Admin, Editor, Viewer)
- **Blog Management**: Posts, Categories, Tags with CRUD operations
- **Permission Matrix**:
  - Admin: Full access to all resources
  - Editor: Can manage blog content
  - Viewer: Read-only access

## Prerequisites

- Node.js >= 20.0.0
- pnpm >= 9.0.0

## Quick Start

### 一键启动 (Server + Web)

```bash
pnpm dev
```

这将使用 Turborepo 同时启动：
- **Server**: http://localhost:3001 (API)
- **Web**: http://localhost:3000 (Dashboard)
- **API Docs**: http://localhost:3001/docs

### 单独启动

```bash
pnpm dev:server   # 只启动后端
pnpm dev:web      # 只启动前端
pnpm dev:all      # 同时启动 (使用 & 后台运行)
```

## Scripts

```bash
pnpm install      # 安装所有依赖
pnpm dev          # 启动所有应用 (Turborepo)
pnpm dev:server   # 启动后端 (NestJS)
pnpm dev:web      # 启动前端 (Next.js)
pnpm build        # 构建所有应用
pnpm lint         # 检查所有应用
pnpm setup        # 一键初始化: install + db:generate + db:migrate + db:seed
pnpm db:generate  # 生成 Prisma Client
pnpm db:migrate   # 运行数据库迁移
pnpm db:seed      # 填充初始数据
pnpm db:studio    # 打开 Prisma Studio
```

## Default Credentials

After seeding:

- **Email**: admin@example.com
- **Password**: Admin@123!

## Project Structure

```
├── apps/
│   ├── server/          # NestJS backend
│   │   ├── src/
│   │   │   ├── modules/  # Auth, Users, Roles, Blog modules
│   │   │   ├── common/   # Guards, Decorators, Filters
│   │   │   └── prisma/   # Prisma service
│   │   └── prisma/
│   │       ├── schema.prisma
│   │       └── seed.ts
│   │
│   ├── web/             # Next.js frontend
│   │   └── src/
│   │       ├── app/      # Pages (App Router)
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── lib/      # API client, utilities
│   │       └── stores/    # Zustand stores
│   │
│   └── client/          # Tauri desktop
│       └── src-tauri/    # Rust code
│
├── packages/
│   ├── shared/          # Shared types, validators
│   └── config/          # ESLint, TypeScript configs
│
└── turbo.json           # Build orchestration
```

## API Documentation

When the server is running, visit:

```
http://localhost:3001/docs
```

## API Endpoints

### Authentication
- POST `/api/auth/login` - Login
- POST `/api/auth/register` - Register
- POST `/api/auth/refresh` - Refresh token
- POST `/api/auth/logout` - Logout

### Posts
- GET `/api/posts` - List posts
- GET `/api/posts/:id` - Get post
- POST `/api/posts` - Create post
- PATCH `/api/posts/:id` - Update post
- DELETE `/api/posts/:id` - Delete post
- POST `/api/posts/:id/publish` - Publish post
- POST `/api/posts/:id/archive` - Archive post

### Categories & Tags
- GET `/api/categories` - List categories
- POST `/api/categories` - Create category
- PATCH `/api/categories/:id` - Update category
- DELETE `/api/categories/:id` - Delete category

### Users & Roles (Admin only)
- GET `/api/users` - List users
- POST `/api/users` - Create user
- PATCH `/api/users/:id` - Update user
- GET `/api/roles` - List roles
- PATCH `/api/roles/:id/permissions` - Update role permissions
