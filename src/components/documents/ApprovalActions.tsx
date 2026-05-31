'use client';
import { useState } from 'react';
import { processApproval } from '@/actions/routing';

export function ApprovalActions({ approvalId, documentId }: { approvalId: number; documentId: number }) {
  const [showReject, setShowReject] = useState(false);
  const [processing, setProcessing] = useState(false);

  async function handleApprove() {
    setProcessing(true);
    const fd = new FormData();
    fd.set('approvalId', approvalId.toString());
    fd.set('decision', 'approved');
    fd.set('comments', 'Approved');
    await processApproval(fd);
    setProcessing(false);
  }

  async function handleReject(formData: FormData) {
    setProcessing(true);
    formData.set('approvalId', approvalId.toString());
    formData.set('decision', 'rejected');
    await processApproval(formData);
    setProcessing(false);
    setShowReject(false);
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 140 }}>
      <button className="btn btn-success btn-sm" onClick={handleApprove} disabled={processing}>
        {processing ? '...' : '✓ Approve'}
      </button>
      <button className="btn btn-danger btn-sm" onClick={() => setShowReject(!showReject)} disabled={processing}>
        ✗ Reject
      </button>
      {showReject && (
        <form action={handleReject} style={{ marginTop: 8 }}>
          <textarea className="form-textarea" name="comments" placeholder="Reason for rejection..." rows={2} required style={{ fontSize: '0.8rem', minHeight: 60 }} />
          <button type="submit" className="btn btn-danger btn-sm" style={{ width: '100%', marginTop: 6 }} disabled={processing}>
            Confirm Rejection
          </button>
        </form>
      )}
    </div>
  );
}
