import * as React from 'react';

interface EditBaselineOptions {
  // Fields that differ between the opened values and the server
  changedCount: number;
  dirty: boolean;
  busy: boolean;
  // Loads the server values into the form
  load: () => void;
}

// True when the server moved under an admin's unsaved edits; an untouched form just follows it
export function useEditConflict({ changedCount, dirty, busy, load }: EditBaselineOptions): boolean {
  const outdated = changedCount > 0 && !busy;
  const follow = React.useEffectEvent(load);
  React.useEffect(() => {
    if (outdated && !dirty) follow();
  }, [outdated, dirty]);
  return outdated && dirty;
}
