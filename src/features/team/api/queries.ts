import { useQuery } from '@tanstack/react-query';
import { teamService } from './service';

export const teamKeys = {
  all: ['team'] as const,
  members: () => [...teamKeys.all, 'members'] as const,
  settings: () => [...teamKeys.all, 'settings'] as const,
  roles: () => [...teamKeys.all, 'roles'] as const,
  audit: () => [...teamKeys.all, 'audit'] as const
};

export function useTeamMembers() {
  return useQuery({ queryKey: teamKeys.members(), queryFn: () => teamService.members() });
}

export function useTeamSettings() {
  return useQuery({ queryKey: teamKeys.settings(), queryFn: () => teamService.settings() });
}

export function useRolePermissions() {
  return useQuery({ queryKey: teamKeys.roles(), queryFn: () => teamService.rolePermissions() });
}

export function useAuditLog() {
  return useQuery({ queryKey: teamKeys.audit(), queryFn: () => teamService.auditLog() });
}
