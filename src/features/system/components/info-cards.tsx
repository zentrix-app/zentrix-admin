import type { ReactNode } from 'react';
import {
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZKv,
  ZPill,
  zTouchText
} from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import { timeAgo } from '@/lib/relative-time';
import { cn } from '@/lib/utils';
import { MonitoringState, type SystemStatusDto } from '../api/types';
import { ADMIN_COMMIT, ADMIN_COMMITS, BACKEND_COMMITS, SERVICE_LABEL } from '../constants';

const SHORT_COMMIT = 7;
const UNKNOWN = 'Không rõ';

interface CardProps {
  status: SystemStatusDto;
}

interface InfoCardProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

function InfoCard({ title, subtitle, children }: InfoCardProps) {
  return (
    <ZCard span={6} aria-label={title}>
      <ZCardHeader title={title} subtitle={subtitle} />
      <ZCardBody className='text-[13px]'>{children}</ZCardBody>
    </ZCard>
  );
}

function CommitLink({ commit, base }: { commit: string; base: string }) {
  if (!commit) return 'Bản chạy ở máy';
  return (
    <a
      href={`${base}/${commit}`}
      target='_blank'
      rel='noreferrer'
      className={cn('text-z-primary-text font-mono underline', zTouchText)}
    >
      {commit.slice(0, SHORT_COMMIT)}
    </a>
  );
}

export function VersionCard({ status }: CardProps) {
  return (
    <InfoCard title='Phiên bản' subtitle='Bản code đang chạy'>
      <ZKv label='Môi trường' value={status.environment} />
      <ZKv label='Backend' value={<CommitLink commit={status.commit} base={BACKEND_COMMITS} />} />
      <ZKv label='Backend chạy từ' value={timeAgo(status.startedAt)} />
      <ZKv
        label='Trang quản trị'
        value={<CommitLink commit={ADMIN_COMMIT} base={ADMIN_COMMITS} />}
      />
    </InfoCard>
  );
}

export function BackupCard({ status }: CardProps) {
  const known = status.monitoring === MonitoringState.OK;
  const when = (at: string | null) => (at ? timeAgo(at) : known ? 'Chưa có' : UNKNOWN);
  return (
    <InfoCard title='Sao lưu' subtitle='Bản gần nhất của database, đã kiểm tra đọc được'>
      <ZKv label='Trên server' value={when(status.backupAt)} />
      <ZKv label='Ngoài server' value={when(status.offsiteBackupAt)} />
    </InfoCard>
  );
}

const usdt = (amount: string) => `${formatAmount(amount)} USDT`;

export function LimitsCard({ status }: CardProps) {
  const { withdrawals: w } = status;
  const orOff = (amount: string, off: string) => (Number(amount) > 0 ? usdt(amount) : off);
  return (
    <InfoCard
      title='Hạn mức rút'
      subtitle='Chỉ đổi được trên server, để ai chiếm được trang này cũng không tự nâng được'
    >
      <ZKv label='Tối đa mỗi lệnh' value={usdt(w.maxAmount)} />
      <ZKv
        label='Chờ duyệt khi rút quá, trong 24 giờ'
        value={orOff(w.approvalThreshold, 'Không duyệt tay')}
      />
      <ZKv label='Vận hành duyệt tối đa' value={orOff(w.operatorApprovalMax, 'Không được duyệt')} />
      <ZKv label='Ví nhận mới phải chờ' value={`${formatAmount(w.walletCooldownHours, 0)} giờ`} />
      <ZKv label='Số block xác nhận' value={w.requiredConfirmations} />
    </InfoCard>
  );
}

export function ServicesCard({ status }: CardProps) {
  return (
    <InfoCard title='Dịch vụ' subtitle='Giám sát gọi thử liên tục'>
      {status.services.length === 0 && <p className='text-z-muted m-0'>{UNKNOWN}</p>}
      {status.services.map(({ service, up }) => (
        <ZKv
          key={service}
          label={SERVICE_LABEL[service] ?? service}
          value={
            <ZPill tone={up ? 'up' : 'down'} dot>
              {up ? 'Hoạt động' : 'Không trả lời'}
            </ZPill>
          }
        />
      ))}
    </InfoCard>
  );
}
