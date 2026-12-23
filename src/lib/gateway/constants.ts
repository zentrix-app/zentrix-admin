export interface ServiceConfig {
  name: string;
  baseUrl: string;
  prefix?: string;
  apiKeyHeader?: string;
  apiKey?: string;
  // Upstream paths below the prefix, lower case, that are never proxied
  blockedPaths?: string[];
  // Paths that take a multipart file instead of JSON
  uploadPaths?: string[];
}

// broker-svc runs on its own; the monolith has no /brokers routes
const DEFAULT_BROKER_URL = 'http://localhost:8082';
const DEFAULT_BACKEND_URL = process.env.BACKEND_API_URL ?? 'http://localhost:8080';

export const SERVICE_CONFIGS: Record<string, ServiceConfig> = {
  ADMIN: {
    name: 'Admin Read API',
    baseUrl: process.env.ADMIN_SERVICE_URL ?? DEFAULT_BACKEND_URL,
    prefix: '/api/v1/admin'
  },
  AUTH: {
    name: 'Auth & User Service',
    baseUrl: process.env.AUTH_SERVICE_URL ?? DEFAULT_BACKEND_URL,
    prefix: '/api/v1/auth',
    apiKeyHeader: 'X-Auth-API-Key',
    apiKey: process.env.AUTH_SERVICE_API_KEY
  },
  ANALYTICS: {
    name: 'Analytics & Reporting Service',
    baseUrl: process.env.ANALYTICS_SERVICE_URL ?? DEFAULT_BACKEND_URL,
    prefix: '/api/v1/analytics',
    apiKeyHeader: 'X-Analytics-API-Key',
    apiKey: process.env.ANALYTICS_SERVICE_API_KEY
  },
  BROKER: {
    name: 'Broker & Exchange Management Service',
    baseUrl: process.env.BROKER_SERVICE_URL ?? DEFAULT_BROKER_URL,
    prefix: '/api/v1/brokers',
    apiKeyHeader: 'X-Broker-API-Key',
    apiKey: process.env.BROKER_SERVICE_API_KEY,
    uploadPaths: ['/reports/csv']
  },
  WALLET: {
    name: 'Wallet & Payout-Wallet Service',
    baseUrl: process.env.WALLET_SERVICE_URL ?? DEFAULT_BACKEND_URL,
    prefix: '/api/v1/wallet',
    apiKeyHeader: 'X-Wallet-API-Key',
    apiKey: process.env.WALLET_SERVICE_API_KEY
  },
  PAYOUT: {
    name: 'EVM Payout Service',
    baseUrl: process.env.PAYOUT_SERVICE_URL ?? DEFAULT_BACKEND_URL,
    prefix: '/api/v1/payouts',
    apiKeyHeader: 'X-Payout-API-Key',
    apiKey: process.env.PAYOUT_SERVICE_API_KEY
  },
  STREAM: {
    name: 'Real-time Event Stream Service',
    baseUrl: process.env.STREAM_SERVICE_URL ?? DEFAULT_BACKEND_URL,
    prefix: '/api/v1/stream',
    apiKeyHeader: 'X-Stream-API-Key',
    apiKey: process.env.STREAM_SERVICE_API_KEY
  }
};
