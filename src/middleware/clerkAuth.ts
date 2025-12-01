import type { FastifyRequest, FastifyReply } from 'fastify';
import { clerkClient, verifyToken } from '@clerk/fastify';
import config from '../config/index.js';

export interface AuthenticatedRequest extends FastifyRequest {
  userId?: string;
  sessionId?: string;
}

/**
 * Middleware for Clerk JWT authentication
 * Validates the JWT token from Authorization header
 */
export async function clerkAuthMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return reply.status(401).send({ error: 'Unauthorized: Missing or invalid token' });
  }

  const token = authHeader.substring(7);

  try {
    const secretKey = config.get('clerk.secretKey');
    if (!secretKey) {
      request.log.error('Clerk secret key is not configured');
      return reply.status(500).send({ error: 'Internal server error' });
    }

    const verifiedToken = await verifyToken(token, {
      secretKey,
    });

    (request as AuthenticatedRequest).userId = verifiedToken.sub;
    (request as AuthenticatedRequest).sessionId = verifiedToken.sid;
  } catch (error) {
    request.log.error(error, 'Token verification failed');
    return reply.status(401).send({ error: 'Unauthorized: Invalid token' });
  }
}

export { clerkClient };
