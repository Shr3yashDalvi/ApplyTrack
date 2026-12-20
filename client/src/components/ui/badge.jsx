import { cn } from '../../lib/utils.js';
import { PRIORITY_STYLES, STATUS_STYLES } from '../../lib/constants.js';

export function Badge({ className, children }) {
  return (
    <span className={cn('inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium', className)}>{children}</span>
  );
}

export function StatusBadge({ status }) {
  return <Badge className={STATUS_STYLES[status] || STATUS_STYLES.Saved}>{status}</Badge>;
}

export function PriorityBadge({ priority }) {
  return <Badge className={PRIORITY_STYLES[priority] || PRIORITY_STYLES.Medium}>{priority}</Badge>;
}
