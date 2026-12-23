'use client';

import { toast } from 'sonner';
import { ZKv } from '@/components/zentrix/primitives';
import { useCreateTenant } from '../../api/admin-queries';
import { toCreateBody } from '../../api/connection';
import { TenantBanner } from '../shared/tenant-banner';
import { StepCard } from './step-card';
import { useWizard } from './wizard-context';
import { WIZARD_STEP_META, WizardStep } from './wizard-config';
import { WizardFooter } from './wizard-footer';

export function StepReview() {
  const { draft, goTo, finish } = useWizard();
  const create = useCreateTenant();
  const { info, sso } = draft;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await create.mutateAsync(toCreateBody(info, sso));
      toast.success(`Đã tạo sàn ${info.name}`);
      finish();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Không tạo được sàn');
    }
  };

  return (
    <form onSubmit={handleSubmit} className='flex flex-col'>
      <StepCard
        title={WIZARD_STEP_META[WizardStep.REVIEW].title}
        description='Xem lại trước khi tạo sàn trên hệ thống.'
      >
        <div className='text-[13px]'>
          <ZKv label='Tên sàn' value={info.name} />
          <ZKv label='Mã sàn' value={<span className='font-mono'>{info.code}</span>} />
          <ZKv label='Issuer URL' value={sso.issuer || 'Điền sau'} />
          <ZKv label='Client ID' value={sso.clientId || 'Điền sau'} />
          <ZKv label='Client secret' value={sso.clientSecret.trim() ? 'Đã nhập' : 'Không có'} />
        </div>
        <TenantBanner>
          Sàn mới được tạo ở trạng thái <b className='text-z-fg'>Tạm ngưng</b>, chưa ai đăng nhập
          được cho tới khi bạn kích hoạt. Kiểm tra lại mã sàn vì không đổi được sau khi tạo.
        </TenantBanner>
        <WizardFooter
          onBack={() => goTo(WizardStep.SSO)}
          busy={create.isPending}
          nextLabel='Tạo sàn'
        />
      </StepCard>
    </form>
  );
}
