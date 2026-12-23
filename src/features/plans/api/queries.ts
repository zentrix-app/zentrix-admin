import { usePlatformMutation } from '@/features/subscriptions/api/queries';
import { planService } from './service';

export const useSavePlan = () => usePlatformMutation(planService.save);

export const useArchivePlan = () => usePlatformMutation(planService.archive);
