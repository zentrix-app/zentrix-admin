'use client';

import { CheckRow } from '../shared/check-row';
import { useWizard } from './wizard-context';
import { WizardStep } from './wizard-config';
import { SAMPLE_STATEMENT_DAY } from './wizard-sample';

export function OpenChecklist() {
  const { draft, completed, domain } = useWizard();
  const items = [
    {
      key: 'info',
      done: completed.has(WizardStep.INFO),
      label: `Thông tin sàn · ${domain} đã trỏ DNS`
    },
    {
      key: 'sso',
      done: draft.ssoTested,
      label: 'Đăng nhập SSO · đăng nhập thử thành công, đọc được mã khách'
    },
    {
      key: 'webhook',
      done: completed.has(WizardStep.TRADE_DATA),
      label: 'Webhook · nhận 1 sự kiện thử, chữ ký hợp lệ'
    },
    {
      key: 'statement',
      done: draft.statementTested,
      label: `Sao kê · kéo thử ${SAMPLE_STATEMENT_DAY}: 0 lệnh (sàn test)`
    },
    {
      key: 'f0',
      done: completed.has(WizardStep.F0),
      label: (
        <>
          F0 · <span className='font-mono'>{draft.f0.partnerId}</span> · mã{' '}
          {draft.f0.referralCode || '—'}
        </>
      )
    }
  ];

  return (
    <ul className='border-z-line m-0 flex list-none flex-col gap-3 rounded-[16px] border p-[18px]'>
      {items.map((item) => (
        <CheckRow key={item.key} done={item.done}>
          {item.label}
        </CheckRow>
      ))}
    </ul>
  );
}
