import type { Page } from '@/lib/services/base.service';
import { platformApi } from '@/lib/services/platform.service';
import { teamApi } from '@/lib/services/team.service';
import type {
  ChangePasswordBody,
  CreateAdminBody,
  UpdateAdminBody
} from '@/lib/services/team.types';
import { toAuditEntry, toAuditParams, toCredentials, toTeamMember } from './mapper';
import type { AdminCredentials, AuditEntryDto, AuditFilters, TeamMemberDto } from './types';

export const teamService = {
  async members(): Promise<TeamMemberDto[]> {
    return (await teamApi.admins()).map(toTeamMember);
  },

  async create(body: CreateAdminBody): Promise<AdminCredentials> {
    return toCredentials(await teamApi.createAdmin(body));
  },

  async resetCredentials(id: string): Promise<AdminCredentials> {
    return toCredentials(await teamApi.resetCredentials(id));
  },

  update: (id: string, body: UpdateAdminBody) => teamApi.updateAdmin(id, body),

  changePassword: (body: ChangePasswordBody) => teamApi.changePassword(body),

  async auditLog(
    filters: AuditFilters,
    page: number,
    pageSize: number
  ): Promise<Page<AuditEntryDto>> {
    const result = await platformApi.auditLogs(toAuditParams(filters, page, pageSize));
    return { ...result, items: result.items.map(toAuditEntry) };
  }
};
