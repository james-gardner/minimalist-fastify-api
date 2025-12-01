import convict from 'convict';

const config = convict({
  env: {
    doc: 'The application environment.',
    format: ['production', 'development', 'test'],
    default: 'development',
    env: 'NODE_ENV',
  },
  server: {
    host: {
      doc: 'The host to bind to.',
      format: String,
      default: '0.0.0.0',
      env: 'HOST',
    },
    port: {
      doc: 'The port to bind to.',
      format: 'port',
      default: 3000,
      env: 'PORT',
    },
  },
  clerk: {
    publishableKey: {
      doc: 'Clerk publishable key.',
      format: String,
      default: '',
      env: 'CLERK_PUBLISHABLE_KEY',
      sensitive: true,
    },
    secretKey: {
      doc: 'Clerk secret key.',
      format: String,
      default: '',
      env: 'CLERK_SECRET_KEY',
      sensitive: true,
    },
  },
  clientAuth: {
    clientId: {
      doc: 'Client ID for M2M/API authentication.',
      format: String,
      default: '',
      env: 'CLIENT_ID',
      sensitive: true,
    },
    clientSecret: {
      doc: 'Client secret for M2M/API authentication.',
      format: String,
      default: '',
      env: 'CLIENT_SECRET',
      sensitive: true,
    },
  },
  database: {
    connectionString: {
      doc: 'PostgreSQL connection string.',
      format: String,
      default: 'postgresql://localhost:5432/app',
      env: 'DATABASE_URL',
      sensitive: true,
    },
  },
});

// Validate configuration
config.validate({ allowed: 'strict' });

export default config;
