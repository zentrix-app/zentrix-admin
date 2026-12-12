// Narrow shape so this works before TenantDto.brokerCode exists everywhere
interface BrokerCoded {
  code: string;
  brokerCode?: string;
}

// Broker code broker-svc knows the tenant by; falls back to the tenant code
export const brokerCodeOf = (tenant: BrokerCoded) => tenant.brokerCode ?? tenant.code;
