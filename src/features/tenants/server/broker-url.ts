// BROKER_SERVICE_URL is for this server's own calls and may be internal, so brokers are never shown that one
export const brokerPublicUrl = (): string =>
  process.env.BROKER_PUBLIC_URL?.trim().replace(/\/+$/, '') ?? '';
