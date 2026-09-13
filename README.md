# 📸 Content Creator — Instagram Publishing Platform

A production-ready platform for uploading content (PPTX or images), processing it automatically (slide conversion, watermark removal, image optimization), and publishing to Instagram via the Graph API.

## Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                         Frontend (React + Vite)                 │
│  MUI • React Query • React Hook Form • React Dropzone • Axios  │
└──────────────────────┬───────────────────────────────────────────┘
                       │ HTTP / REST
┌──────────────────────▼───────────────────────────────────────────┐
│                     Backend (NestJS)                             │
│  ┌─────────┐  ┌──────────┐  ┌────────────┐  ┌───────────────┐  │
│  │ Upload  │  │  Posts    │  │ Dashboard  │  │   Settings    │  │
│  │ Module  │  │  Module   │  │  Module    │  │   Module      │  │
│  └────┬────┘  └──────────┘  └────────────┘  └───────────────┘  │
│       │                                                         │
│  ┌────▼────────────────────────────────────────────────────┐    │
│  │            Queue Module (BullMQ + Redis)                │    │
│  │  ┌─────────────────┐    ┌──────────────────────┐       │    │
│  │  │ Processing      │    │ Publishing           │       │    │
│  │  │ Worker          │    │ Worker               │       │    │
│  │  └────────┬────────┘    └──────────┬───────────┘       │    │
│  └───────────│─────────────────────────│──────────────────┘    │
│              │                         │                        │
│  ┌───────────▼──────────┐  ┌──────────▼───────────────────┐    │
│  │ Processing Module    │  │ Instagram Module              │    │
│  │ ┌─────────────────┐  │  │ ┌───────────────────────────┐│    │
│  │ │ Strategy Pattern │  │  │ │ Instagram Graph API       ││    │
│  │ │ • ImageProcessor │  │  │ │ • Single Image Posts      ││    │
│  │ │ • PptxProcessor  │  │  │ │ • Carousel Posts          ││    │
│  │ └─────────────────┘  │  │ └───────────────────────────┘│    │
│  │ ┌─────────────────┐  │  │ ┌───────────────────────────┐│    │
│  │ │ Services         │  │  │ │ Publisher Interface       ││    │
│  │ │ • WatermarkRemov │  │  │ │ (extensible to LinkedIn,  ││    │
│  │ │ • ImageOptimizer │  │  │ │  Facebook, Twitter, etc.) ││    │
│  │ │ • PptxConverter  │  │  │ └───────────────────────────┘│    │
│  │ └─────────────────┘  │  └──────────────────────────────┘    │
│  └──────────────────────┘                                       │
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐     │
│  │ Storage Module (Strategy Pattern)                      │     │
│  │ • LocalStorageProvider (current)                       │     │
│  │ • Extensible to S3, Cloudinary                         │     │
│  └────────────────────────────────────────────────────────┘     │
└──────────────────────┬──────────────────────────────────────────┘
                       │
          ┌────────────┴────────────┐
          │                         │
   ┌──────▼──────┐          ┌──────▼──────┐
   │ PostgreSQL  │          │   Redis     │
   │ (Prisma)    │          │ (BullMQ)    │
   └─────────────┘          └─────────────┘
```

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 19, TypeScript, Vite, MUI 6, React Query, React Hook Form, React Dropzone, Zod |
| **Backend** | NestJS 11, TypeScript, Prisma, BullMQ, Sharp, Multer, Pino |
| **Database** | PostgreSQL 16 |
| **Queue** | Redis 7, BullMQ |
| **Processing** | LibreOffice Headless, pdf2pic, Sharp |
| **Infrastructure** | Docker, Docker Compose |

## Prerequisites

- **Node.js** 18+
- **Docker & Docker Compose** (recommended)
- **PostgreSQL** 16+
- **Redis** 7+
- **LibreOffice** (for PPTX conversion) — included in Docker setup

## Quick Start with Docker

```bash
# 1. Clone and navigate
cd content-creation

# 2. Copy environment file
cp .env.example .env

# 3. Start infrastructure (PostgreSQL + Redis)
docker-compose up -d postgres redis

# 4. Install dependencies
cd apps/api && npm install
cd ../web && npm install
cd ../..

# 5. Generate Prisma client and run migrations
cd apps/api
npx prisma generate
npx prisma db push
cd ../..

# 6. Start development servers
npm run dev
```

The app will be available at:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:3000/api
- **API Health**: http://localhost:3000/api/health

## Full Docker Setup

```bash
# Build and start everything
docker-compose up --build

# Frontend: http://localhost:5173
# Backend:  http://localhost:3000
```

## Project Structure

```
content-creation/
├── apps/
│   ├── api/                          # NestJS Backend
│   │   ├── prisma/
│   │   │   ├── schema.prisma         # Database schema
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── src/
│   │   │   ├── common/               # Shared utilities
│   │   │   │   ├── constants/
│   │   │   │   ├── dto/
│   │   │   │   ├── filters/
│   │   │   │   ├── interceptors/
│   │   │   │   └── utils/
│   │   │   ├── dashboard/            # Dashboard stats
│   │   │   ├── health/               # Health checks
│   │   │   ├── instagram/            # Instagram Graph API
│   │   │   │   ├── interfaces/
│   │   │   │   └── publishers/
│   │   │   ├── posts/                # Posts CRUD
│   │   │   ├── processing/           # File processing
│   │   │   │   ├── interfaces/
│   │   │   │   ├── processors/
│   │   │   │   └── services/
│   │   │   ├── queue/                # BullMQ queues
│   │   │   │   └── processors/
│   │   │   ├── settings/             # App settings
│   │   │   ├── storage/              # File storage
│   │   │   │   └── providers/
│   │   │   └── upload/               # File upload
│   │   ├── Dockerfile
│   │   └── package.json
│   │
│   └── web/                          # React Frontend
│       ├── src/
│       │   ├── api/                  # Axios API functions
│       │   ├── components/           # Reusable components
│       │   ├── hooks/                # React Query hooks
│       │   ├── layouts/              # Dashboard layout
│       │   ├── pages/                # Route pages
│       │   ├── theme/                # MUI theme
│       │   ├── types/                # TypeScript types
│       │   └── utils/                # Utilities
│       ├── Dockerfile
│       └── package.json
│
├── docker-compose.yml
├── .env.example
└── package.json
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/posts/upload` | Upload file with metadata |
| `GET` | `/api/posts` | List posts (paginated, searchable) |
| `GET` | `/api/posts/:id` | Get single post detail |
| `POST` | `/api/posts/:id/publish` | Publish a post |
| `POST` | `/api/posts/:id/retry` | Retry a failed post |
| `DELETE` | `/api/posts/:id` | Delete a post |
| `GET` | `/api/dashboard` | Get dashboard stats |
| `GET` | `/api/settings` | Get app settings |
| `GET` | `/api/health` | Health check |

## Processing Pipeline

### Single Image Upload
```
Upload → Store Original → Create Processing Job →
Remove Watermark (notebooklm-watermark-remover) → Optimize Image → Save Processed →
Publish to Instagram (Single Image Post)
```

### PPTX Upload
```
Upload → Store Original → Create Processing Job →
Convert PPTX → PDF (LibreOffice) → PDF → PNGs (pdf2pic) →
Remove Watermarks → Optimize Images → Save Processed →
Publish to Instagram (Carousel Post)
```

## Design Patterns

- **Strategy Pattern**: File processors (ImageProcessor, PptxProcessor) and publishers (InstagramPublisher)
- **Repository Pattern**: Prisma service abstracts data access
- **Dependency Injection**: NestJS IoC container throughout
- **Factory Pattern**: Storage provider selection based on config
- **Observer Pattern**: BullMQ queue-based async processing

## Instagram Setup

1. Create a [Meta Developer](https://developers.facebook.com/) account
2. Create a new app with Instagram Graph API access
3. Get a Business/Creator Instagram account
4. Generate a long-lived access token
5. Set `INSTAGRAM_ACCESS_TOKEN` and `INSTAGRAM_BUSINESS_ACCOUNT_ID` in `.env`

> **Note**: Instagram requires images to be publicly accessible via URL. In development, use a tunnel (ngrok) or deploy to a public server.

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://...` |
| `REDIS_HOST` | Redis hostname | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `INSTAGRAM_ACCESS_TOKEN` | Instagram Graph API token | — |
| `INSTAGRAM_BUSINESS_ACCOUNT_ID` | Instagram business account ID | — |
| `INSTAGRAM_API_VERSION` | Graph API version | `v21.0` |
| `STORAGE_TYPE` | Storage backend | `local` |
| `STORAGE_LOCAL_PATH` | Local storage directory | `./uploads` |
| `PUBLIC_URL` | Public URL for the API | `http://localhost:3000` |
| `PORT` | API server port | `3000` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:5173` |
| `LIBREOFFICE_PATH` | LibreOffice binary path | `soffice` |
| `MAX_FILE_SIZE` | Max upload file size (bytes) | `52428800` |

## License

MIT
