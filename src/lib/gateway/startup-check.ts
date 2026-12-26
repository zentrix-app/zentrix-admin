import { warnInvalidIpHeader } from './client-headers';
import { warnInvalidOrigins, warnMissingOrigin } from './request-guard';

// Reports every security setting that is missing or ignored
export function checkSecuritySettings(): void {
  warnInvalidOrigins();
  warnMissingOrigin();
  warnInvalidIpHeader();
}
