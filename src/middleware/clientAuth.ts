import type { FastifyRequest, FastifyReply } from 'fastify';
import { timingSafeEqual } from 'crypto';
import config from '../config/index.js';

export interface ClientAuthenticatedRequest extends FastifyRequest {
  clientId?: string;
}

/**
 * Validates client credentials using timing-safe comparison
 */
function validateClientCredentials(clientId: string, clientSecret: string): boolean {
  const expectedClientId = config.get('clientAuth.clientId');
  const expectedClientSecret = config.get('clientAuth.clientSecret');

  if (!expectedClientId || !expectedClientSecret) {
    return false;
  }

  // Use timing-safe comparison to prevent timing attacks
  const clientIdBuffer = Buffer.from(clientId);
  const expectedClientIdBuffer = Buffer.from(expectedClientId);
  const clientSecretBuffer = Buffer.from(clientSecret);
  const expectedClientSecretBuffer = Buffer.from(expectedClientSecret);

  // Both buffers must be same length for timingSafeEqual
  const clientIdMatch =
    clientIdBuffer.length === expectedClientIdBuffer.length &&
    timingSafeEqual(clientIdBuffer, expectedClientIdBuffer);

  const clientSecretMatch =
    clientSecretBuffer.length === expectedClientSecretBuffer.length &&
    timingSafeEqual(clientSecretBuffer, expectedClientSecretBuffer);

  return clientIdMatch && clientSecretMatch;
}

/**
 * Middleware for Client ID/Secret (M2M) authentication
 * Validates client credentials from headers:
 * - X-Client-ID: The client identifier
 * - X-Client-Secret: The client secret
 */
export async function clientAuthMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const clientId = request.headers['x-client-id'] as string | undefined;
  const clientSecret = request.headers['x-client-secret'] as string | undefined;

  if (!clientId || !clientSecret) {
    return reply.status(401).send({
      error: 'Unauthorized: Missing client credentials',
    });
  }

  if (!validateClientCredentials(clientId, clientSecret)) {
    return reply.status(401).send({
      error: 'Unauthorized: Invalid client credentials',
    });
  }

  (request as ClientAuthenticatedRequest).clientId = clientId;
}
