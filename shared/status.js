// Single source of truth for complaint status transitions (see docs/Flow.md).
const OPEN = ['NEW', 'CLASSIFIED', 'ASSIGNED', 'IN_PROGRESS'];

const TRANSITIONS = {
  NEW: ['CLASSIFIED', 'REJECTED'],
  CLASSIFIED: ['MERGED', 'ASSIGNED', 'REJECTED'],
  ASSIGNED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['RESOLVED', 'REJECTED'],
  MERGED: [],
  RESOLVED: [],
  REJECTED: [],
};

/** @param {string} from @param {string} to */
export const canTransition = (from, to) => TRANSITIONS[from]?.includes(to) ?? false;
export const isOpen = (status) => OPEN.includes(status);
