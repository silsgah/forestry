import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDocument, getDocumentMovements, getDocumentApprovals } from '@/actions/documents';
import { getSession } from '@/lib/auth';
import { formatDateTime, getStatusLabel, getTypeLabel, getPriorityLabel, getActionLabel, getInitials } from '@/lib/utils';
import { RouteDocumentButton } from '@/components/documents/RouteDocumentButton';

export default async function DocumentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const doc = await getDocument(parseInt(id));
  if (!doc) notFound();

  const movements = await getDocumentMovements(doc.id);
  const approvals = await getDocumentApprovals(doc.id);
  const session = await getSession();

  const statusClass: Record<string, string> = {
    draft: 'badge-neutral', in_transit: 'badge-info', pending_approval: 'badge-warning',
    approved: 'badge-success', rejected: 'badge-danger', filed: 'badge-primary', archived: 'badge-neutral',
  };
  const priorityClass: Record<string, string> = { normal: 'badge-neutral', urgent: 'badge-danger', confidential: 'badge-warning' };

  const dotClass = (action: string) => {
    if (action === 'approved') return 'approved';
    if (action === 'rejected') return 'rejected';
    if (action === 'forwarded') return 'forwarded';
    if (action === 'returned' || action === 'revision_requested') return 'returned';
    if (action === 'sent') return 'sent';
    return 'default';
  };

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div>
          <div className="flex items-center gap-12 mb-8">
            <Link href="/dashboard/documents" className="btn btn-ghost btn-sm">← Back</Link>
            <span className="text-sm text-muted">{doc.referenceNumber}</span>
          </div>
          <h1>{doc.title}</h1>
          <div className="flex items-center gap-8 mt-4">
            <span className={`badge ${statusClass[doc.status] || 'badge-neutral'}`}>{getStatusLabel(doc.status)}</span>
            <span className={`badge ${priorityClass[doc.priority] || 'badge-neutral'}`}>{getPriorityLabel(doc.priority)}</span>
            <span className="badge badge-neutral">{getTypeLabel(doc.type)}</span>
            {doc.isConfidential && <span className="badge badge-danger">🔒 Confidential</span>}
          </div>
        </div>
        <div className="page-actions">
          <RouteDocumentButton documentId={doc.id} />
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 24 }}>
        {/* Left: Document Details */}
        <div>
          <div className="card mb-24">
            <div className="card-header"><h3>Document Details</h3></div>
            <div className="card-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
                <div><div className="text-xs text-muted mb-4">Subject</div><div className="font-medium">{doc.subject}</div></div>
                <div><div className="text-xs text-muted mb-4">Department</div><div className="font-medium">{doc.departmentName}</div></div>
                <div><div className="text-xs text-muted mb-4">Created By</div><div className="font-medium">{doc.creatorFirstName} {doc.creatorLastName}</div><div className="text-xs text-muted">{doc.creatorTitle}</div></div>
                <div><div className="text-xs text-muted mb-4">Created</div><div className="font-medium">{formatDateTime(doc.createdAt)}</div></div>
              </div>
              {doc.body && (
                <div style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: 20 }}>
                  <div className="text-xs text-muted mb-8">Content</div>
                  {doc.body.startsWith('<') ? (
                    <div className="document-body" dangerouslySetInnerHTML={{ __html: doc.body }} />
                  ) : (
                    <div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7, fontSize: '0.9rem' }}>{doc.body}</div>
                  )}
                </div>
              )}
              {doc.tags && (
                <div style={{ borderTop: '1px solid var(--color-border-light)', paddingTop: 16, marginTop: 16 }}>
                  <div className="text-xs text-muted mb-8">Tags</div>
                  <div className="flex gap-8" style={{ flexWrap: 'wrap' }}>
                    {doc.tags.split(',').map(t => <span key={t} className="badge badge-primary">{t.trim()}</span>)}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Approval Chain */}
          {approvals.length > 0 && (
            <div className="card mb-24">
              <div className="card-header"><h3>Approval Chain</h3></div>
              <div className="card-body">
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  {approvals.map((a, i) => (
                    <div key={a.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      {i > 0 && <span style={{ color: 'var(--color-text-muted)' }}>→</span>}
                      <div style={{ textAlign: 'center', padding: '12px 16px', background: a.status === 'approved' ? 'var(--color-success-bg)' : a.status === 'rejected' ? 'var(--color-danger-bg)' : 'var(--color-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border-light)' }}>
                        <div className="avatar avatar-sm" style={{ margin: '0 auto 6px', background: a.status === 'approved' ? 'var(--color-success)' : a.status === 'rejected' ? 'var(--color-danger)' : 'var(--color-text-muted)' }}>
                          {getInitials(a.approverFirstName, a.approverLastName)}
                        </div>
                        <div className="text-xs font-medium">{a.approverFirstName} {a.approverLastName}</div>
                        <div className="text-xs text-muted">{a.approverTitle}</div>
                        <span className={`badge ${a.status === 'approved' ? 'badge-success' : a.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`} style={{ marginTop: 4 }}>
                          {a.status === 'pending' ? 'Pending' : a.status === 'approved' ? '✓ Approved' : '✗ Rejected'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Movement Timeline */}
        <div>
          <div className="card">
            <div className="card-header"><h3>Movement Trail</h3></div>
            <div className="card-body">
              {movements.length === 0 ? (
                <div className="empty-state"><h3>No movements yet</h3><p>This document has not been routed.</p></div>
              ) : (
                <div className="timeline">
                  {movements.map((m) => (
                    <div className="timeline-item" key={m.id}>
                      <div className={`timeline-dot ${dotClass(m.action)}`} />
                      <div className="timeline-content">
                        <div className="timeline-header">
                          <strong>{getActionLabel(m.action)}</strong>
                          <time>{formatDateTime(m.createdAt)}</time>
                        </div>
                        <div className="timeline-body">
                          <strong>{m.fromFirstName} {m.fromLastName}</strong>
                          {m.toName && <> → <strong>{m.toName}</strong></>}
                          {m.toDeptName && !m.toName && <> → <strong>{m.toDeptName}</strong></>}
                        </div>
                        {m.comments && <div className="timeline-meta" style={{ fontStyle: 'italic' }}>"{m.comments}"</div>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
