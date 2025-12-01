# Minimalist Fastify API

A minimalist, production-ready Fastify API built with TypeScript, featuring:

- **Fastify** - Fast and low overhead web framework
- **Zod** - TypeScript-first schema validation with type provider
- **Clerk** - User authentication and session management
- **Client Tokens** - M2M (Machine-to-Machine) authentication for API access
- **Slonik** - PostgreSQL client with strict types
- **Convict** - Configuration management

## Requirements

- Node.js >= 24.0.0 (required by Slonik v48)
- PostgreSQL database
- Clerk account for user authentication

## Getting Started

### Installation

```bash
npm install
```

### Configuration

Copy the example environment file and configure your settings:

```bash
cp .env.example .env
```

Environment variables:

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Application environment | `development` |
| `HOST` | Server host | `0.0.0.0` |
| `PORT` | Server port | `3000` |
| `CLERK_PUBLISHABLE_KEY` | Clerk publishable key | - |
| `CLERK_SECRET_KEY` | Clerk secret key | - |
| `CLIENT_ID` | Client ID for M2M authentication | - |
| `CLIENT_SECRET` | Client secret for M2M authentication | - |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://localhost:5432/app` |

### Development

```bash
npm run dev
```

### Production Build

```bash
npm run build
npm start
```

## Docker

Build and run with Docker:

```bash
docker build -t minimalist-fastify-api .
docker run -p 3000:3000 --env-file .env minimalist-fastify-api
```

## API Endpoints

### Health Check

```
GET /health
```

Returns the health status of the API.

**Response:**
```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 123.456
}
```

## Authentication

### Clerk Authentication (User Authentication)

For user authentication, include the Clerk JWT token in the Authorization header:

```
Authorization: Bearer <clerk_jwt_token>
```

### Client Token Authentication (M2M/API Access)

For machine-to-machine authentication, include client credentials in headers:

```
X-Client-ID: <your_client_id>
X-Client-Secret: <your_client_secret>
```

## Project Structure

```
src/
├── config/          # Configuration using convict
├── middleware/      # Authentication middleware
│   ├── clerkAuth.ts     # Clerk JWT authentication
│   └── clientAuth.ts    # Client token authentication
├── plugins/         # Fastify plugins
│   └── database.ts      # Slonik database pool
├── routes/          # API routes
│   └── health.ts        # Health check route
├── app.ts          # Fastify app setup
└── server.ts       # Server entry point
```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run build` | Build TypeScript to JavaScript |
| `npm start` | Start the production server |
| `npm run dev` | Start development server with hot reload |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |
| `npm run format` | Format code with Prettier |
| `npm run format:check` | Check code formatting |
| `npm run typecheck` | Run TypeScript type checking |

## License

MIT