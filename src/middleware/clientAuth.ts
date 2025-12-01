import { timingSafeEqual } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import config from '../config/index.js';

/**
 * Available scopes for client authentication.
 * Add new scopes here as your API grows.
 */
export type ClientScope =
  | 'read:health'
  | 'read:users'
  | 'write:users'
  | 'read:data'
  | 'write:data'
  | 'admin';

/**
 * Client configuration with credentials and allowed scopes
 */
export interface ClientConfig {
  clientId: string;
  clientSecret: string;
  scopes: ClientScope[];
}

export interface ClientAuthenticatedRequest extends FastifyRequest {
  clientId?: string;
  clientScopes?: ClientScope[];
}

/**
 * Valid scopes for runtime validation
 */
const VALID_SCOPES: ClientScope[] = [
  'read:health',
  'read:users',
  'write:users',
  'read:data',
  'write:data',
  'admin',
];

/**
 * Validates that a scope string is a valid ClientScope
 */
function isValidScope(scope: string): scope is ClientScope {
  return VALID_SCOPES.includes(scope as ClientScope);
}

/**
 * Parse clients configuration from environment variable.
 * Format: clientId1:clientSecret1:scope1,scope2;clientId2:clientSecret2:scope3,scope4
 *
 * Falls back to legacy single-client config if CLIENTS is not set.
 */
function getClientsConfig(): ClientConfig[] {
  const clientsEnv = process.env.CLIENTS;

  if (clientsEnv) {
    const clients: ClientConfig[] = [];

    for (const clientStr of clientsEnv.split(';')) {
      const [clientId, clientSecret, scopesStr] = clientStr.split(':');

      // Validate required fields
      if (!clientId || !clientSecret) {
        continue; // Skip invalid client entries
      }

      // Parse and validate scopes
      const scopeStrings = scopesStr?.split(',') || [];
      const validScopes = scopeStrings.filter(isValidScope);

      clients.push({
        clientId,
        clientSecret,
        scopes: validScopes,
      });
    }

    return clients;
  }

  // Fallback to legacy single-client configuration with all scopes (power-user)
  const legacyClientId = config.get('clientAuth.clientId');
  const legacyClientSecret = config.get('clientAuth.clientSecret');

  if (legacyClientId && legacyClientSecret) {
    return [
      {
        clientId: legacyClientId,
        clientSecret: legacyClientSecret,
        scopes: ['admin'], // Legacy clients get admin scope
      },
    ];
  }

  return [];
}

/**
 * Validates client credentials using timing-safe comparison
 * Returns the client config if valid, null otherwise
 */
function validateClientCredentials(clientId: string, clientSecret: string): ClientConfig | null {
  const clients = getClientsConfig();

  for (const client of clients) {
    if (!client.clientId || !client.clientSecret) {
      continue;
    }

    // Use timing-safe comparison to prevent timing attacks
    const clientIdBuffer = Buffer.from(clientId);
    const expectedClientIdBuffer = Buffer.from(client.clientId);
    const clientSecretBuffer = Buffer.from(clientSecret);
    const expectedClientSecretBuffer = Buffer.from(client.clientSecret);

    // Both buffers must be same length for timingSafeEqual
    const clientIdMatch =
      clientIdBuffer.length === expectedClientIdBuffer.length &&
      timingSafeEqual(clientIdBuffer, expectedClientIdBuffer);

    const clientSecretMatch =
      clientSecretBuffer.length === expectedClientSecretBuffer.length &&
      timingSafeEqual(clientSecretBuffer, expectedClientSecretBuffer);

    if (clientIdMatch && clientSecretMatch) {
      return client;
    }
  }

  return null;
}

/**
 * Check if the client has the required scopes.
 * Admin scope grants access to all scopes.
 */
function hasRequiredScopes(clientScopes: ClientScope[], requiredScopes: ClientScope[]): boolean {
  // Admin scope grants access to everything
  if (clientScopes.includes('admin')) {
    return true;
  }

  // Check if all required scopes are present
  return requiredScopes.every((scope) => clientScopes.includes(scope));
}

/**
 * Factory function to create a scoped client authentication middleware.
 * Use this to protect routes with specific scope requirements.
 *
 * @param requiredScopes - Array of scopes required to access the route
 * @returns Fastify preHandler middleware
 *
 * @example
 * // Require read:users scope
 * fastify.get('/users', { preHandler: requireClientScopes(['read:users']) }, handler);
 *
 * // Require multiple scopes
 * fastify.post('/users', { preHandler: requireClientScopes(['read:users', 'write:users']) }, handler);
 */
export function requireClientScopes(requiredScopes: ClientScope[]) {
  return async function scopedClientAuthMiddleware(
    request: FastifyRequest,
    reply: FastifyReply
  ): Promise<void> {
    const clientId = request.headers['x-client-id'] as string | undefined;
    const clientSecret = request.headers['x-client-secret'] as string | undefined;

    if (!clientId || !clientSecret) {
      return reply.status(401).send({
        error: 'Unauthorized',
      });
    }

    const client = validateClientCredentials(clientId, clientSecret);

    if (!client) {
      return reply.status(401).send({
        error: 'Unauthorized',
      });
    }

    // Check if client has required scopes
    if (!hasRequiredScopes(client.scopes, requiredScopes)) {
      return reply.status(403).send({
        error: 'Forbidden: Insufficient scopes',
      });
    }

    (request as ClientAuthenticatedRequest).clientId = clientId;
    (request as ClientAuthenticatedRequest).clientScopes = client.scopes;
  };
}

/**
 * Basic client authentication middleware without scope requirements.
 * Validates client credentials and attaches client info to request.
 * For scope-based access control, use requireClientScopes() instead.
 */
export async function clientAuthMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const clientId = request.headers['x-client-id'] as string | undefined;
  const clientSecret = request.headers['x-client-secret'] as string | undefined;

  if (!clientId || !clientSecret) {
    return reply.status(401).send({
      error: 'Unauthorized',
    });
  }

  const client = validateClientCredentials(clientId, clientSecret);

  if (!client) {
    return reply.status(401).send({
      error: 'Unauthorized',
    });
  }

  (request as ClientAuthenticatedRequest).clientId = clientId;
  (request as ClientAuthenticatedRequest).clientScopes = client.scopes;
}
