import { useQuery } from '@tanstack/react-query';
import { notificationTemplateService } from './service';

export const notificationKeys = {
  all: ['notification-templates'] as const,
  list: () => [...notificationKeys.all, 'list'] as const
};

export function useNotificationTemplates() {
  return useQuery({
    queryKey: notificationKeys.list(),
    queryFn: () => notificationTemplateService.list()
  });
}
