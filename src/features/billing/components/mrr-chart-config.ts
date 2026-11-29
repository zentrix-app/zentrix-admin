import type { ChartConfig } from '@/components/ui/chart';

// Kept apart from the chart so the card can render a legend without loading recharts
export const MRR_CHART_CONFIG = {
  subscriptionUsd: { label: 'Phí gói', color: 'var(--z-data-1)' },
  revenueShareUsd: { label: 'Chia sẻ doanh thu', color: 'var(--z-data-2)' }
} satisfies ChartConfig;

export type MrrSeriesKey = keyof typeof MRR_CHART_CONFIG;
