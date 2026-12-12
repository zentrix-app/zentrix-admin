import PageContainer from '@/components/layout/page-container';
import { FlagsView } from '@/features/flags/components/flags-view';

export default function FeatureFlagsPage() {
  return (
    <PageContainer
      pageEyebrow='Nền tảng · phát hành dần theo % và ghi đè cho từng sàn'
      pageTitle='Feature flags'
    >
      <FlagsView />
    </PageContainer>
  );
}
