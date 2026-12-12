import { useQuery } from '@tanstack/react-query';
import { ApiError, BaseService } from '@/lib/services/base.service';

const HTTP_NOT_FOUND = 404;

// Raw broker-svc entity.PartnerView (GET /api/v1/brokers/:broker/partners)
interface BrokerPartnerDto {
  client_id: string;
  partner_code?: string;
  reported_at: string;
  tenant_user_id?: string;
  user_id?: number;
  role?: string;
  linked: boolean;
}

// Client the broker flagged is_partner; only a hint for picking F0
export interface BrokerPartner {
  clientId: string;
  partnerCode?: string;
  reportedAt: string;
  // Set once the client has logged in to Zentrix
  tenantUserId?: string;
  role?: string;
  linked: boolean;
}

const toPartner = (dto: BrokerPartnerDto): BrokerPartner => ({
  clientId: dto.client_id,
  partnerCode: dto.partner_code,
  reportedAt: dto.reported_at,
  tenantUserId: dto.tenant_user_id,
  role: dto.role,
  linked: dto.linked
});

class BrokerPartnerService extends BaseService {
  constructor() {
    super('/api/broker');
  }

  // Unknown broker (404) means nothing reported yet, not a failure
  async list(brokerCode: string): Promise<BrokerPartner[]> {
    try {
      const rows = await this.get<BrokerPartnerDto[]>(
        `/${encodeURIComponent(brokerCode)}/partners`
      );
      return (rows ?? []).map(toPartner);
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === HTTP_NOT_FOUND) return [];
      throw err;
    }
  }
}

export const brokerPartnerService = new BrokerPartnerService();

export const brokerPartnerKeys = {
  all: ['broker-partners'] as const,
  list: (brokerCode: string) => [...brokerPartnerKeys.all, brokerCode] as const
};

export function useBrokerPartners(brokerCode?: string) {
  return useQuery({
    queryKey: brokerPartnerKeys.list(brokerCode ?? ''),
    queryFn: () => brokerPartnerService.list(brokerCode ?? ''),
    enabled: !!brokerCode,
    retry: false
  });
}
