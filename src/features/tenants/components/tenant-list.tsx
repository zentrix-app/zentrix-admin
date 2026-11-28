import { ZCard, ZCardBody, ZCardHeader, ZPill } from '@/components/zentrix/primitives';
import { TenantItem } from '../constants';

function TenantRow({ tenant }: { tenant: TenantItem }) {
  return (
    <div className='p-4.5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-z-hover transition-colors'>
      <div className='space-y-1'>
        <div className='flex items-center gap-2'>
          <span className='font-mono text-xs font-bold px-2 py-0.5 rounded bg-z-primary-soft text-z-primary uppercase'>
            {tenant.code}
          </span>
          <h4 className='text-sm font-bold text-z-fg'>{tenant.name}</h4>
          <ZPill tone='up' dot>
            {tenant.status}
          </ZPill>
        </div>
        <p className='font-mono text-[11px] text-z-muted'>ID: {tenant.id}</p>
      </div>

      <div className='flex items-center gap-6 text-xs text-z-muted'>
        <div>
          <span className='text-[10px] uppercase font-bold text-z-muted block'>Tỷ lệ mặc định</span>
          <span className='font-mono font-bold text-z-fg'>{tenant.defaultRate}</span>
        </div>
        <div>
          <span className='text-[10px] uppercase font-bold text-z-muted block'>Trạng thái F0</span>
          <span className='font-bold text-z-up'>{tenant.f0Status}</span>
        </div>
      </div>
    </div>
  );
}

export function TenantList({ tenants }: { tenants: TenantItem[] }) {
  return (
    <ZCard className='overflow-hidden'>
      <ZCardHeader
        title='Danh Sách Sàn Đối Tác (Tenants)'
        className='border-b border-z-line pb-4'
      />
      <ZCardBody className='p-0'>
        <div className='divide-y divide-z-line-soft'>
          {tenants.map((t) => (
            <TenantRow key={t.id} tenant={t} />
          ))}
        </div>
      </ZCardBody>
    </ZCard>
  );
}
