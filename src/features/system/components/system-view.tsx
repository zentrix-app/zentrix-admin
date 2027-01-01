'use client';

import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { LoadErrorCard } from '@/components/zentrix/load-error';
import { ZButton, ZGrid } from '@/components/zentrix/primitives';
import { useSystemStatus } from '../api/queries';
import { systemIssues } from '../utils/issues';
import { BackupCard, LimitsCard, ServicesCard, VersionCard } from './info-cards';
import { SystemIssues } from './system-issues';

// One place to see whether anything needs the owner; nothing here changes the system
export function SystemView() {
  const query = useSystemStatus();
  const { data: status } = query;

  return (
    <PageContainer
      isLoading={query.isLoading}
      pageEyebrow='Chỉ xem, tự làm mới mỗi phút'
      pageTitle='Tình trạng hệ thống'
      pageHeaderAction={
        <ZButton onClick={() => void query.refetch()} disabled={query.isFetching}>
          <Icons.refresh aria-hidden='true' /> Làm mới
        </ZButton>
      }
    >
      {status ? (
        <div className='flex flex-col gap-5 max-[760px]:gap-3.5'>
          <SystemIssues issues={systemIssues(status)} />
          <ZGrid>
            <ServicesCard status={status} />
            <BackupCard status={status} />
            <LimitsCard status={status} />
            <VersionCard status={status} />
          </ZGrid>
        </div>
      ) : (
        <LoadErrorCard title='Không tải được tình trạng hệ thống' query={query} />
      )}
    </PageContainer>
  );
}
