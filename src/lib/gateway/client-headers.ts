import { isIP } from 'node:net';

const MAX_USER_AGENT_LENGTH = 512;

// Characters HTTP allows in a header name
const HEADER_NAME_RE = /^[!#$%&'*+.^_`|~0-9a-z-]+$/i;

const configuredIpHeader = () => process.env.TRUSTED_CLIENT_IP_HEADER?.trim();

// Called at startup; an unusable name is ignored instead of failing every proxied call
export function warnInvalidIpHeader(): void {
  const name = configuredIpHeader();
  if (!name || HEADER_NAME_RE.test(name)) return;
  console.error(
    `TRUSTED_CLIENT_IP_HEADER ${JSON.stringify(name)} is ignored: it is not a header name. ` +
      'The audit log will not show client addresses. Use one name, e.g. x-real-ip'
  );
}

// Who is behind the request, for the backend's audit log and rate limits
export function clientHeaders(incoming: Headers): Record<string, string> {
  const userAgent = incoming.get('user-agent')?.slice(0, MAX_USER_AGENT_LENGTH);
  // Only the header our own ingress overwrites is believed; unset means no address is sent
  const ipHeader = configuredIpHeader();
  const ip = ipHeader && HEADER_NAME_RE.test(ipHeader) ? incoming.get(ipHeader)?.trim() : undefined;
  return {
    ...(userAgent && { 'User-Agent': userAgent }),
    // The backend's nginx limits requests by CF-Connecting-IP; without it every admin shares one allowance
    ...(ip && isIP(ip) && { 'X-Forwarded-For': ip, 'CF-Connecting-IP': ip })
  };
}
