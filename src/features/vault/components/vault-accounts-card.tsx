import {
  ZCard,
  ZCardBody,
  ZCardHeader,
  ZPill,
  ZTable,
  ZTd,
  ZTh,
  type ZSpan
} from '@/components/zentrix/primitives';
import { formatAmount } from '@/lib/format-number';
import type { VaultSnapshotDto } from '../api/types';
import { LOW_GAS_BNB, ROLE_LABEL, ROLE_TONE } from '../constants';
import { cn } from '@/lib/utils';
import { VaultAddress } from './vault-address';

const GAS_DIGITS = 4;

export function VaultAccountsCard({
  snapshot,
  span
}: {
  snapshot: VaultSnapshotDto;
  span?: ZSpan;
}) {
  return (
    <ZCard span={span} aria-label='Ví và quyền trên vault'>
      <ZCardHeader
        title='Ví và quyền'
        subtitle='Ví vận hành khai báo trong VAULT_ACCOUNTS, cộng admin trên chain'
      />
      <ZCardBody className='px-0 pb-2'>
        <ZTable>
          <thead>
            <tr>
              <ZTh>Ví</ZTh>
              <ZTh>Quyền</ZTh>
              <ZTh align='right'>Gas (BNB)</ZTh>
            </tr>
          </thead>
          <tbody>
            {snapshot.accounts.map((a) => (
              <tr key={a.address}>
                <ZTd>
                  <div className='font-medium'>{a.label}</div>
                  <VaultAddress address={a.address} explorerUrl={snapshot.explorerUrl} />
                </ZTd>
                <ZTd>
                  <div className='flex flex-wrap gap-1'>
                    {a.roles.length === 0 && <span className='text-z-muted'>Không có</span>}
                    {a.roles.map((r) => (
                      <ZPill key={r} tone={ROLE_TONE[r]}>
                        {ROLE_LABEL[r]}
                      </ZPill>
                    ))}
                  </div>
                </ZTd>
                <ZTd
                  align='right'
                  className={cn(Number(a.gasBnb) < LOW_GAS_BNB && 'text-z-warn-text')}
                >
                  {formatAmount(a.gasBnb, GAS_DIGITS)}
                </ZTd>
              </tr>
            ))}
          </tbody>
        </ZTable>
      </ZCardBody>
    </ZCard>
  );
}
