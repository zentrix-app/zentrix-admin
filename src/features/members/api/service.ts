import { MOCK_MEMBERS, MOCK_UNOWNED_MT_ACCOUNTS } from './mock';
import { MemberDto, UnownedMtAccountDto } from './types';

// No member admin API in the backend yet; resolves design sample data
export const memberService = {
  async list(): Promise<MemberDto[]> {
    return MOCK_MEMBERS;
  },

  async unownedMtAccounts(): Promise<UnownedMtAccountDto[]> {
    return MOCK_UNOWNED_MT_ACCOUNTS;
  }
};
