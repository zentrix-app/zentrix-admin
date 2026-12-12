import { toast } from 'sonner';
import type { UploadReportResult } from '../types';

// Toasts accepted/rejected counts; warns with the first rejected line
export function toastStatementResult(result: UploadReportResult, prefix?: string) {
  const counts = `nhận ${result.accepted} dòng, từ chối ${result.rejected}`;
  const summary = prefix ? `${prefix}: ${counts}` : `Đã ${counts} dòng`;
  const first = result.errors?.[0];
  if (result.rejected > 0)
    toast.warning(summary, {
      description: first && `${first.kind} · ${first.ref}: ${first.reason}`
    });
  else toast.success(summary);
}
