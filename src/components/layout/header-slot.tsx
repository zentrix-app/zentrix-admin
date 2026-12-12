'use client';

import * as React from 'react';

interface HeaderSlotValue {
  content: React.ReactNode;
  setContent: (node: React.ReactNode) => void;
}

const HeaderSlotContext = React.createContext<HeaderSlotValue | null>(null);

export function HeaderSlotProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = React.useState<React.ReactNode>(null);
  const value = React.useMemo(() => ({ content, setContent }), [content]);
  return <HeaderSlotContext.Provider value={value}>{children}</HeaderSlotContext.Provider>;
}

export function useHeaderSlot(): HeaderSlotValue {
  const ctx = React.useContext(HeaderSlotContext);
  if (!ctx) throw new Error('useHeaderSlot must be used inside HeaderSlotProvider');
  return ctx;
}

/**
 * Replaces the default breadcrumb header with page-specific content
 * (e.g. the dashboard title plus filter, range and export buttons).
 */
export function PageHeaderSlot({ children }: { children: React.ReactNode }) {
  const { setContent } = useHeaderSlot();
  React.useLayoutEffect(() => {
    setContent(children);
  }, [children, setContent]);
  React.useLayoutEffect(() => () => setContent(null), [setContent]);
  return null;
}
