// ============================================================
// FC Ghana DMS — Utility Helpers
// ============================================================

/**
 * Generate a document reference number.
 * Format: FC/[DEPT_CODE]/[YEAR]/[SEQ_NUM]
 */
export function generateReferenceNumber(deptCode: string, sequenceNum: number): string {
  const year = new Date().getFullYear();
  const seq = String(sequenceNum).padStart(5, '0');
  return `FC/${deptCode}/${year}/${seq}`;
}

/**
 * Format a date string for display.
 */
export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Format a date string with time for display.
 */
export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Get initials from a name.
 */
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/**
 * Get a human-readable label for document status.
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: 'Draft',
    in_transit: 'In Transit',
    pending_approval: 'Pending Approval',
    approved: 'Approved',
    rejected: 'Rejected',
    filed: 'Filed',
    archived: 'Archived',
  };
  return labels[status] || status;
}

/**
 * Get a human-readable label for document type.
 */
export function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    memo: 'Memo',
    letter: 'Letter',
    report: 'Report',
    minutes: 'Minutes',
    circular: 'Circular',
    contract: 'Contract',
    permit: 'Permit',
    policy: 'Policy Document',
    invoice: 'Invoice',
    other: 'Other',
  };
  return labels[type] || type;
}

/**
 * Get a human-readable label for priority.
 */
export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    normal: 'Normal',
    urgent: 'Urgent',
    confidential: 'Confidential',
  };
  return labels[priority] || priority;
}

/**
 * Get a human-readable label for movement action.
 */
export function getActionLabel(action: string): string {
  const labels: Record<string, string> = {
    sent: 'Sent',
    forwarded: 'Forwarded',
    returned: 'Returned',
    approved: 'Approved',
    rejected: 'Rejected',
    revision_requested: 'Revision Requested',
    filed: 'Filed',
    archived: 'Archived',
  };
  return labels[action] || action;
}

/**
 * Get user's role display label.
 */
export function getRoleLabel(role: string): string {
  const labels: Record<string, string> = {
    admin: 'System Admin',
    ceo: 'Chief Executive',
    director: 'Director',
    hod: 'Head of Department',
    secretary: 'Secretary',
    officer: 'Officer',
    registry: 'Registry',
  };
  return labels[role] || role;
}

/**
 * Format file size for display.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * Get relative time (e.g., "2 hours ago").
 */
export function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
}
