import { ZKpiTabs, type ZKpiItem } from '@/components/zentrix/primitives';
import { formatCount } from '@/features/plans/utils';
import { cn } from '@/lib/utils';
import { UsageKpi, type UsageSummary } from '../types';

interface UsageKpisProps {
  summary: UsageSummary;
  value: UsageKpi;
  onValueChange: (kpi: UsageKpi) => void;
  className?: string;
}

// Selecting a KPI re-sorts the table by the matching column
export function UsageKpis({ summary, value, onValueChange, className }: UsageKpisProps) {
  const items: ZKpiItem<UsageKpi>[] = [
    {
      key: UsageKpi.NEAR,
      label: 'Sàn gần giới hạn',
      value: (
        <span className={cn(summary.nearCount > 0 && 'text-z-warn-text')}>{summary.nearCount}</span>
      ),
      unit: 'sàn'
    },
    {
      key: UsageKpi.OVER,
      label: 'Sàn vượt giới hạn',
      value: (
        <span className={cn(summary.overCount > 0 && 'text-z-down-text')}>{summary.overCount}</span>
      ),
      unit: 'sàn'
    },
    {
      key: UsageKpi.API,
      label: 'Tổng API call',
      value: formatCount(summary.apiCalls),
      unit: 'kỳ này'
    },
    { key: UsageKpi.TRADES, label: 'Tổng lệnh', value: formatCount(summary.trades), unit: 'kỳ này' }
  ];
  return (
    <ZKpiTabs
      ariaLabel='Tóm tắt usage kỳ hiện tại · chọn để sắp xếp bảng'
      items={items}
      value={value}
      onValueChange={onValueChange}
      className={className}
    />
  );
}
