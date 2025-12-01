import Fastify from 'fastify';
import {
  serializerCompiler,
  validatorCompiler,
  type ZodTypeProvider,
} from 'fastify-type-provider-zod';
import config from './config/index.js';
import { healthRoutes } from './routes/health.js';

export async function buildApp() {
  const fastify = Fastify({
    logger: {
      level: config.get('env') === 'production' ? 'info' : 'debug',
      transport:
        config.get('env') !== 'production'
          ? {
              target: 'pino-pretty',
              options: {
                translateTime: 'HH:MM:ss Z',
                ignore: 'pid,hostname',
              },
            }
          : undefined,
    },
  });

  // Set up Zod type provider
  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);

  // Register routes
  await fastify.register(healthRoutes);

  return fastify.withTypeProvider<ZodTypeProvider>();
}
