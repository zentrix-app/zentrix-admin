import * as React from 'react';
import { BrokerDataTabs } from '@/features/broker-data/components/broker-data-tabs';

// One menu entry, three pages: the tabs stay while the page below them changes
export default function BrokerDataLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className='w-full max-w-[1360px] px-7 pt-3 max-[900px]:px-4'>
        <BrokerDataTabs />
      </div>
      {children}
    </>
  );
}
