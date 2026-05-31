import Link from 'next/link';
import { getDocuments } from '@/actions/documents';
import { getStatusLabel, getTypeLabel, getPriorityLabel, formatDate } from '@/lib/utils';

function statusBadgeClass(status: string) {
  const map: Record<string, string> = { draft: 'badge-neutral', in_transit: 'badge-info', pending_approval: 'badge-warning', approved: 'badge-success', rejected: 'badge-danger', filed: 'badge-primary', archived: 'badge-neutral' };
  return map[status] || 'badge-neutral';
}
function priorityBadgeClass(p: string) {
  const map: Record<string, string> = { normal: 'badge-neutral', urgent: 'badge-danger', confidential: 'badge-warning' };
  return map[p] || 'badge-neutral';
}

export default async function DocumentsPage() {
  const docs = await getDocuments();

  return (
    <div className="animate-slide">
      <div className="page-header">
        <div><h1>All Documents</h1><p>{docs.length} documents in the system</p></div>
        <div className="page-actions">
          <Link href="/dashboard/documents/new" className="btn btn-primary">➕ New Document</Link>
        </div>
      </div>
      <div className="card">
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>Reference</th><th>Title</th><th>Type</th><th>Priority</th><th>Department</th><th>Status</th><th>Created</th></tr>
            </thead>
            <tbody>
              {docs.length === 0 ? (
                <tr><td colSpan={7} className="empty-state"><h3>No documents yet</h3><p>Create your first document to get started.</p></td></tr>
              ) : docs.map((doc) => (
                <tr key={doc.id}>
                  <td><Link href={`/dashboard/documents/${doc.id}`} className="table-link font-medium">{doc.referenceNumber}</Link></td>
                  <td style={{ maxWidth: 280 }}>
                    <div className="truncate font-medium">{doc.title}</div>
                    <div className="text-xs text-muted">{doc.creatorFirstName} {doc.creatorLastName}</div>
                  </td>
                  <td><span className="badge badge-neutral">{getTypeLabel(doc.type)}</span></td>
                  <td><span className={`badge ${priorityBadgeClass(doc.priority)}`}>{getPriorityLabel(doc.priority)}</span></td>
                  <td className="text-sm">{doc.departmentName}</td>
                  <td><span className={`badge ${statusBadgeClass(doc.status)}`}>{getStatusLabel(doc.status)}</span></td>
                  <td className="text-sm text-muted">{formatDate(doc.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
