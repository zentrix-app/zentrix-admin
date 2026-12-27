'use client';

import * as React from 'react';
import { type DetailParam, useCloseMissing } from '@/hooks/use-detail-param';
import type { WithdrawalView } from '../types';

export enum SettleDialog {
  NONE = 'none',
  CONFIRM = 'confirm',
  REFUND = 'refund',
  APPROVE = 'approve',
  REJECT = 'reject'
}

// Active row for the detail panel, checked rows for bulk actions, and the open dialog;
// `ready` is false while the rows are not known yet
export function useRowSelection(visible: WithdrawalView[], detail: DetailParam, ready: boolean) {
  const [checked, setChecked] = React.useState<Set<string>>(() => new Set());
  const [dialog, setDialog] = React.useState<SettleDialog>(SettleDialog.NONE);
  // Row the dialog acts on, pinned so a refetch cannot swap it while open
  const [dialogView, setDialogView] = React.useState<WithdrawalView>();

  const byId = React.useMemo(() => new Map(visible.map((row) => [row.id, row])), [visible]);
  const picked = detail.id ? byId.get(detail.id) : undefined;
  const active = picked ?? visible[0];
  useCloseMissing(detail, ready, !!picked);

  const toggle = React.useCallback((id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  // Only rows still visible count toward bulk actions
  const checkedIds = React.useMemo(
    () => [...checked].filter((id) => byId.has(id)),
    [checked, byId]
  );

  return {
    active,
    // Chosen by the admin, not just the first row
    isPicked: !!picked,
    checked,
    checkedIds,
    toggle,
    clearChecked: () => setChecked(new Set()),
    dialog,
    dialogView,
    openDialog: (kind: SettleDialog) => {
      setDialogView(active);
      setDialog(kind);
    },
    closeDialog: () => setDialog(SettleDialog.NONE)
  };
}
