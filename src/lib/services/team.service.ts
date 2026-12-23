import { BaseService } from './base.service';
import type {
  AdminAccountRaw,
  AdminCredentialsRaw,
  ChangePasswordBody,
  CreateAdminBody,
  CurrentAdminRaw,
  UpdateAdminBody
} from './team.types';

const adminPath = (id: string) => `/admins/${encodeURIComponent(id)}`;

// Admin accounts: /api/v1/auth/admin/*
export class TeamApiService extends BaseService {
  constructor() {
    super('/api/auth/admin');
  }

  me(): Promise<CurrentAdminRaw> {
    return this.get('/me');
  }

  admins(): Promise<AdminAccountRaw[]> {
    return this.get('/admins');
  }

  createAdmin(body: CreateAdminBody): Promise<AdminCredentialsRaw> {
    return this.post('/admins', body);
  }

  updateAdmin(id: string, body: UpdateAdminBody): Promise<unknown> {
    return this.patch(adminPath(id), body);
  }

  resetCredentials(id: string): Promise<AdminCredentialsRaw> {
    return this.post(`${adminPath(id)}/reset-credentials`);
  }

  async changePassword(body: ChangePasswordBody): Promise<unknown> {
    // Renews an expired session first: a 401 below must mean wrong credentials
    await this.me();
    return this.post('/me/password', body);
  }
}

export const teamApi = new TeamApiService();
