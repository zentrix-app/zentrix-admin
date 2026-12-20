import {
  MOCK_AUDIT_AS_OF,
  MOCK_AUDIT_LOG,
  MOCK_ROLE_PERMISSIONS,
  MOCK_TEAM_MEMBERS,
  MOCK_TEAM_SETTINGS
} from './mock';
import { AuditLogDto, RolePermissionMatrix, TeamMemberDto, TeamSettingsDto } from './types';

// No team/roles/audit endpoint in the backend yet; resolves design sample data
export const teamService = {
  async members(): Promise<TeamMemberDto[]> {
    return MOCK_TEAM_MEMBERS;
  },

  async settings(): Promise<TeamSettingsDto> {
    return MOCK_TEAM_SETTINGS;
  },

  async rolePermissions(): Promise<RolePermissionMatrix> {
    return MOCK_ROLE_PERMISSIONS;
  },

  async auditLog(): Promise<AuditLogDto> {
    return { asOf: MOCK_AUDIT_AS_OF, entries: MOCK_AUDIT_LOG };
  }
};
