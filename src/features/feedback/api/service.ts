import { BaseService } from '@/lib/services/base.service';
import type { FeedbackPayload, FeedbackResult } from './types';

// Next route POST /api/feedback, which creates the GitHub issue; no backend involved
class FeedbackService extends BaseService {
  constructor() {
    super('/api');
  }

  submit(payload: FeedbackPayload): Promise<FeedbackResult> {
    return this.post('/feedback', payload);
  }
}

export const feedbackService = new FeedbackService();
