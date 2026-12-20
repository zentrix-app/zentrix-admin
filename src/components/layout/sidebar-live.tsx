// Live activity card; sample numbers until a realtime feed exists
const LIVE_ONLINE = 37;
const LIVE_ORDERS_PER_MIN = 12;
const LIVE_WINDOW = '30 phút';
// One bar per minute, % of the busiest minute
const LIVE_BARS = [
  48, 93, 87, 34, 65, 95, 78, 98, 92, 26, 95, 19, 78, 51, 88, 47, 42, 78, 87, 88, 78, 68, 99, 37,
  47, 99, 37, 84, 67, 19
];

// Hidden on short screens so the nav keeps room
export function SidebarLive() {
  return (
    <div className='border-z-card-line bg-z-surface shrink-0 rounded-[14px] border p-3 [@media(max-height:720px)]:hidden'>
      <div className='flex items-center justify-between'>
        <span className='flex items-center gap-1.5 text-[11px] font-semibold'>
          <span
            aria-hidden='true'
            className='bg-z-up size-[7px] rounded-full shadow-[0_0_0_3px_var(--z-up-soft)]'
          />
          Trực tiếp
        </span>
        <span className='text-z-muted text-[11px]'>{LIVE_WINDOW}</span>
      </div>
      <div className='mt-1.5 mb-2 flex items-baseline gap-1.5' role='status' aria-live='polite'>
        <span className='num text-xl font-bold'>{LIVE_ONLINE}</span>
        <span className='text-z-muted text-[11px]'>
          đang online · {LIVE_ORDERS_PER_MIN} lệnh/phút
        </span>
      </div>
      <div aria-hidden='true' className='flex h-9 items-end gap-0.5'>
        {LIVE_BARS.map((h, i) => (
          <span
            key={i}
            className='bg-z-primary flex-1 rounded-[2px] opacity-85'
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
    </div>
  );
}
