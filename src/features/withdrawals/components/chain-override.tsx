import * as React from 'react';
import { Icons } from '@/components/icons';
import { ZButton } from '@/components/zentrix/primitives';
import { SettleCode } from '../lib/settle-codes';
import type { SettleProblem } from '../lib/settle-error';
import { CodeConfirmInput, codeMatches } from './code-confirm-input';
import { SettleBanner } from './settle-dialog-shell';

export enum OverrideKind {
  REFUND = 'REFUND',
  CONFIRM = 'CONFIRM'
}

interface OverrideCopy {
  title: string;
  headline: string;
  risk: (amount: string) => string;
  // Shown when the server cannot ask the vault, so the admin has to
  lookUp: string;
  button: (amount: string) => string;
}

const COPY: Record<OverrideKind, OverrideCopy> = {
  [OverrideKind.REFUND]: {
    title: 'Hoàn tiền không qua kiểm tra',
    headline: 'Hoàn tiền không qua kiểm tra có thể khiến công ty trả hai lần.',
    risk: (amount) =>
      `Nếu giao dịch vẫn thành công sau đó, người rút giữ cả ${amount} vừa hoàn lẫn tiền trên blockchain, và không thu hồi được. Chỉ làm khi bạn đã tự kiểm tra và chắc chắn giao dịch không thể thành công.`,
    lookUp:
      'Trước khi hoàn, hãy tra giao dịch và vault cũ của lệnh này trên BscScan. Nếu lệnh đã được trả mà vẫn hoàn tiền, công ty sẽ trả hai lần.',
    button: (amount) => `Vẫn hoàn ${amount}, bỏ qua kiểm tra`
  },
  [OverrideKind.CONFIRM]: {
    title: 'Xác nhận không qua kiểm tra',
    headline: 'Xác nhận không qua kiểm tra có thể khiến người rút không nhận được tiền.',
    risk: (amount) =>
      `Lệnh sẽ đóng lại và ${amount} đang giữ được tính là đã trả. Nếu sau đó phải trả lại cho người rút, công ty có thể trả hai lần. Chỉ làm khi bạn đã tự thấy giao dịch thành công, đúng ví và đúng số tiền.`,
    lookUp:
      'Trước khi xác nhận, hãy tra giao dịch và vault cũ của lệnh này trên BscScan để chắc chắn lệnh đã được trả.',
    button: () => 'Vẫn xác nhận thành công, bỏ qua kiểm tra'
  }
};

interface ChainOverrideProps {
  problem: SettleProblem;
  kind: OverrideKind;
  code: string;
  amountLabel: string;
  // Required fields of the dialog are still missing
  blocked?: boolean;
  busy: boolean;
  onOverride: () => void;
}

// Super admins only: settles although the blockchain check did not pass
export function ChainOverride({
  problem,
  kind,
  code,
  amountLabel,
  blocked = false,
  busy,
  onOverride
}: ChainOverrideProps) {
  const [typed, setTyped] = React.useState('');
  const copy = COPY[kind];
  return (
    <section
      aria-label={copy.title}
      className='border-z-down grid gap-3 rounded-[14px] border p-3.5'
    >
      <SettleBanner tone='down' icon={<Icons.alertCircle />}>
        <b className='text-z-fg'>{copy.headline}</b> {copy.risk(amountLabel)} Thao tác này được ghi
        riêng vào nhật ký.
      </SettleBanner>
      {problem.code === SettleCode.VAULT_UNVERIFIABLE && (
        <p className='m-0 text-[12px] font-semibold'>{copy.lookUp}</p>
      )}
      <CodeConfirmInput id='override-code' code={code} value={typed} onChange={setTyped} />
      <ZButton
        className='bg-z-down text-z-bg hover:bg-z-down hover:text-z-bg border-transparent hover:opacity-90'
        disabled={!codeMatches(typed, code) || blocked || busy}
        onClick={onOverride}
      >
        {busy && <Icons.spinner className='size-4 animate-spin' />}
        {copy.button(amountLabel)}
      </ZButton>
    </section>
  );
}
