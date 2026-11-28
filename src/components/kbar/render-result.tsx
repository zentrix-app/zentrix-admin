'use client';

import { KBarResults, useMatches, type ActionImpl } from 'kbar';
import ResultItem from './result-item';

function RenderItem({
  item,
  active,
  rootActionId
}: {
  item: string | ActionImpl;
  active: boolean;
  rootActionId: string;
}) {
  if (typeof item === 'string') {
    return (
      <div className='text-muted-foreground px-4 py-2 text-xs font-bold uppercase tracking-wider'>
        {item}
      </div>
    );
  }
  return <ResultItem action={item} active={active} currentRootActionId={rootActionId} />;
}

function createRenderer(rootActionId: string) {
  return function renderResult({ item, active }: { item: string | ActionImpl; active: boolean }) {
    return <RenderItem item={item} active={active} rootActionId={rootActionId} />;
  };
}

export default function RenderResults() {
  const { results, rootActionId } = useMatches();

  if (results.length === 0) {
    return (
      <div className='text-muted-foreground px-6 py-8 text-center text-sm'>
        Không tìm thấy kết quả nào phù hợp
      </div>
    );
  }

  return <KBarResults items={results} onRender={createRenderer(rootActionId ?? '')} />;
}
