import { MOCK_TEMPLATES } from './mock';
import { NotificationTemplateDto } from './types';

// No template list/save endpoint yet (notification-svc only has preview/test-send, not proxied here)
export const notificationTemplateService = {
  async list(): Promise<NotificationTemplateDto[]> {
    return MOCK_TEMPLATES;
  }
};
