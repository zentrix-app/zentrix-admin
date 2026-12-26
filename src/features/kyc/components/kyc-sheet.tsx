'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle
} from '@/components/ui/sheet';
import { Skeleton } from '@/components/ui/skeleton';
import { LoadError } from '@/components/zentrix/load-error';
import { ZKv, ZPill, zText } from '@/components/zentrix/primitives';
import { formatAuditTime } from '@/features/team/utils/audit-format';
import { formatReportDay } from '@/lib/report-day';
import { cn } from '@/lib/utils';
import { useKycProfile } from '../api/queries';
import { KycStatus, type KycProfileDto, type KycRowDto } from '../api/types';
import { countryLabel, idTypeLabel, KYC_STATUS_META } from '../constants';
import { KycActions } from './kyc-actions';
import { KycDocuments } from './kyc-documents';

function ProfileFacts({ profile }: { profile: KycProfileDto }) {
  return (
    <div className='text-[13px]'>
      <ZKv label='Họ tên trên giấy tờ' value={<b>{profile.fullName}</b>} />
      <ZKv label='Ngày sinh' value={formatReportDay(profile.birthDate)} />
      <ZKv label='Quốc gia' value={countryLabel(profile.country)} />
      <ZKv label='Loại giấy tờ' value={idTypeLabel(profile.idType)} />
      <ZKv
        label='Số giấy tờ'
        value={<span className={cn(zText.mono, 'break-all')}>{profile.idNumber}</span>}
      />
      <ZKv label='Nộp lúc' value={formatAuditTime(profile.submittedAt)} />
      {profile.reviewedAt && (
        <ZKv
          label='Xử lý lúc'
          value={
            <span className='block text-right'>
              {formatAuditTime(profile.reviewedAt)}
              {profile.reviewedBy && (
                <span className='text-z-muted block text-[11px] break-all'>
                  {profile.reviewedBy}
                </span>
              )}
            </span>
          }
        />
      )}
      {profile.status === KycStatus.REJECTED && profile.rejectReason && (
        <ZKv
          label='Lý do từ chối'
          value={<span className='block text-right'>{profile.rejectReason}</span>}
        />
      )}
    </div>
  );
}

interface KycSheetProps {
  row: KycRowDto;
  tenantName: string;
  onClose: () => void;
}

export function KycSheet({ row, tenantName, onClose }: KycSheetProps) {
  const query = useKycProfile(row.tenantUserId);
  const profile = query.data;
  const status = profile?.status ?? row.status;
  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent className='bg-z-surface border-z-line text-z-fg shadow-z-pop w-full gap-5 overflow-y-auto sm:max-w-xl'>
        <SheetHeader className='pt-0 pr-8'>
          <SheetTitle className='text-z-fg flex flex-wrap items-center gap-2 text-base'>
            {row.memberName}
            {status && (
              <ZPill tone={KYC_STATUS_META[status].tone} dot>
                {KYC_STATUS_META[status].label}
              </ZPill>
            )}
          </SheetTitle>
          <SheetDescription className='text-z-muted text-[12px] break-all'>
            {row.memberEmail} · {tenantName}
          </SheetDescription>
        </SheetHeader>
        {query.error ? (
          <LoadError title='Không mở được hồ sơ' query={query} />
        ) : profile ? (
          <>
            <ProfileFacts profile={profile} />
            <KycDocuments profile={profile} />
            {status === KycStatus.PENDING && <KycActions profile={profile} onDone={onClose} />}
          </>
        ) : (
          <>
            <Skeleton className='h-52 w-full' />
            <Skeleton className='h-40 w-full' />
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
