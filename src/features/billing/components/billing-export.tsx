'use client';

import { Icons } from '@/components/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import { ZButton } from '@/components/zentrix/primitives';

interface BillingExportProps {
  // Absent when there is nothing to export
  onInvoices?: () => void;
  onRevenue?: () => void;
}

// The only export button of the page; it asks what to export when there are two files
export function BillingExport({ onInvoices, onRevenue }: BillingExportProps) {
  const only = onInvoices ?? onRevenue;
  if (!only) return null;
  if (!onInvoices || !onRevenue) {
    return (
      <ZButton onClick={only}>
        <Icons.download aria-hidden='true' /> Xuất CSV
      </ZButton>
    );
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ZButton>
          <Icons.download aria-hidden='true' /> Xuất CSV
          <Icons.chevronDown aria-hidden='true' />
        </ZButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end'>
        <DropdownMenuItem onSelect={onInvoices}>Hoá đơn đang hiện</DropdownMenuItem>
        <DropdownMenuItem onSelect={onRevenue}>Doanh thu theo tháng</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
