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

#### Scopes

Client tokens support granular access control through scopes. Available scopes:

| Scope | Description |
|-------|-------------|
| `read:health` | Access health check endpoint |
| `read:users` | Read user data |
| `write:users` | Create/update user data |
| `read:data` | Read application data |
| `write:data` | Create/update application data |
| `admin` | Full access to all endpoints |

#### Configuration

Configure multiple clients with different scopes using the `CLIENTS` environment variable:

```bash
# Format: clientId:clientSecret:scope1,scope2;clientId2:clientSecret2:scope3
CLIENTS=readonly-client:secret1:read:health,read:users;admin-client:secret2:admin
```

Or use the legacy single-client configuration (grants admin scope):

```bash
CLIENT_ID=your_client_id
CLIENT_SECRET=your_client_secret
```

#### Usage in Routes

Use the `requireClientScopes` factory to protect routes:

```typescript
import { requireClientScopes } from './middleware/clientAuth.js';

// Require specific scopes
fastify.get('/users', { preHandler: requireClientScopes(['read:users']) }, handler);

// Require multiple scopes
fastify.post('/users', { preHandler: requireClientScopes(['read:users', 'write:users']) }, handler);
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
| `npm run lint` | Run Biome linter |
| `npm run lint:fix` | Fix linting issues with Biome |
| `npm run format` | Format code with Biome |
| `npm run format:check` | Check code formatting with Biome |
| `npm run check` | Run Biome linting and formatting checks |
| `npm run check:fix` | Fix linting and formatting issues with Biome |
| `npm run typecheck` | Run TypeScript type checking |

## License

MIT