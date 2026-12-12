import { smoothPath, toChartPoints } from '@/components/zentrix/chart-utils';

const VB_W = 300;
const VB_H = 60;
// Headroom above the peak so the curve sits mid-box like the design
const PEAK_HEADROOM = 1.5;

// Full-width commission area for the detail panel
export function AgentTrend({ values }: { values: number[] }) {
  if (values.length < 2) return null;
  const max = Math.max(...values) * PEAK_HEADROOM;
  const line = smoothPath(toChartPoints(values, VB_W, VB_H, { min: 0, max }), VB_H);
  return (
    <svg
      viewBox={`0 0 ${VB_W} ${VB_H}`}
      preserveAspectRatio='none'
      className='mt-1.5 h-[60px] w-full'
      aria-hidden='true'
    >
      <path
        d={`${line} L${VB_W} ${VB_H} L0 ${VB_H} Z`}
        className='fill-z-primary'
        fillOpacity={0.12}
      />
      <path
        d={line}
        fill='none'
        className='stroke-z-primary'
        strokeWidth={2}
        vectorEffect='non-scaling-stroke'
      />
    </svg>
  );
}
