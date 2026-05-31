// ============================================================
// FC Ghana DMS — Routing & Approval Server Actions
// ============================================================
'use server';

import { revalidatePath } from 'next/cache';
import { eq, and } from 'drizzle-orm';
import db from '@/lib/db';
import { documents, documentMovements, documentApprovals, notifications } from '@/lib/schema';
import { getSession } from '@/lib/auth';

export async function routeDocument(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated' };

  const documentId = parseInt(formData.get('documentId') as string);
  const toUserId = formData.get('toUserId') ? parseInt(formData.get('toUserId') as string) : null;
  const toDepartmentId = formData.get('toDepartmentId') ? parseInt(formData.get('toDepartmentId') as string) : null;
  const action = (formData.get('action') as string) || 'sent';
  const comments = formData.get('comments') as string;
  const dueDate = formData.get('dueDate') as string;

  if (!documentId) return { error: 'Document ID is required.' };
  if (!toUserId && !toDepartmentId) return { error: 'Please select a recipient.' };

  const now = new Date().toISOString();

  db.insert(documentMovements).values({
    documentId, fromUserId: session.userId, fromDepartmentId: session.departmentId,
    toUserId, toDepartmentId, action: action as any, comments: comments || null,
    dueDate: dueDate || null, createdAt: now,
  }).run();

  // Update document status
  const newStatus = action === 'sent' || action === 'forwarded' ? 'in_transit' : undefined;
  if (newStatus) {
    db.update(documents).set({ status: newStatus, updatedAt: now }).where(eq(documents.id, documentId)).run();
  }

  // Create notification
  if (toUserId) {
    const doc = db.select({ title: documents.title }).from(documents).where(eq(documents.id, documentId)).get();
    db.insert(notifications).values({
      userId: toUserId, type: 'document_received', title: 'Document Received',
      message: `${session.firstName} ${session.lastName} sent you: ${doc?.title || 'a document'}`,
      documentId, createdAt: now,
    }).run();
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/inbox');
  revalidatePath('/dashboard/sent');
  revalidatePath(`/dashboard/documents/${documentId}`);
  return { success: true };
}

export async function sendForApproval(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated' };

  const documentId = parseInt(formData.get('documentId') as string);
  const approverIds = (formData.get('approverIds') as string).split(',').map(Number).filter(Boolean);
  const comments = formData.get('comments') as string;

  if (!documentId || approverIds.length === 0) return { error: 'Document and approvers are required.' };

  const now = new Date().toISOString();

  // Create approval chain
  approverIds.forEach((approverId, index) => {
    db.insert(documentApprovals).values({
      documentId, stepOrder: index + 1, approverId, status: 'pending', createdAt: now,
    }).run();
  });

  // Update document status
  db.update(documents).set({ status: 'pending_approval', updatedAt: now }).where(eq(documents.id, documentId)).run();

  // Create movement record
  db.insert(documentMovements).values({
    documentId, fromUserId: session.userId, fromDepartmentId: session.departmentId,
    toUserId: approverIds[0], action: 'sent', comments: comments || 'Submitted for approval',
    createdAt: now,
  }).run();

  // Notify first approver
  const doc = db.select({ title: documents.title }).from(documents).where(eq(documents.id, documentId)).get();
  db.insert(notifications).values({
    userId: approverIds[0], type: 'approval_request', title: 'Approval Required',
    message: `${session.firstName} ${session.lastName} requests approval: ${doc?.title || 'a document'}`,
    documentId, createdAt: now,
  }).run();

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/approvals');
  return { success: true };
}

export async function processApproval(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated' };

  const approvalId = parseInt(formData.get('approvalId') as string);
  const decision = formData.get('decision') as string; // approved, rejected, revision_requested
  const comments = formData.get('comments') as string;

  if (!approvalId || !decision) return { error: 'Approval ID and decision are required.' };

  const now = new Date().toISOString();

  // Update approval
  db.update(documentApprovals).set({
    status: decision as any, comments: comments || null, actedAt: now,
  }).where(eq(documentApprovals.id, approvalId)).run();

  // Get the approval details
  const approval = db.select().from(documentApprovals).where(eq(documentApprovals.id, approvalId)).get();
  if (!approval) return { error: 'Approval not found.' };

  // Create movement record
  db.insert(documentMovements).values({
    documentId: approval.documentId, fromUserId: session.userId,
    fromDepartmentId: session.departmentId, action: decision as any,
    comments: comments || null, createdAt: now,
  }).run();

  if (decision === 'approved') {
    // Check if there are more approvers
    const nextApproval = db.select().from(documentApprovals)
      .where(and(eq(documentApprovals.documentId, approval.documentId), eq(documentApprovals.status, 'pending')))
      .orderBy(documentApprovals.stepOrder).limit(1).get();

    if (!nextApproval) {
      // All approved — update document status
      db.update(documents).set({ status: 'approved', updatedAt: now }).where(eq(documents.id, approval.documentId)).run();
    } else {
      // Notify next approver
      const doc = db.select({ title: documents.title }).from(documents).where(eq(documents.id, approval.documentId)).get();
      db.insert(notifications).values({
        userId: nextApproval.approverId, type: 'approval_request', title: 'Approval Required',
        message: `Your approval is needed: ${doc?.title || 'a document'}`,
        documentId: approval.documentId, createdAt: now,
      }).run();
    }
  } else if (decision === 'rejected') {
    db.update(documents).set({ status: 'rejected', updatedAt: now }).where(eq(documents.id, approval.documentId)).run();
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/approvals');
  revalidatePath(`/dashboard/documents/${approval.documentId}`);
  return { success: true };
}

export async function markAsRead(movementId: number) {
  const now = new Date().toISOString();
  db.update(documentMovements).set({ isRead: true, readAt: now }).where(eq(documentMovements.id, movementId)).run();
  revalidatePath('/dashboard/inbox');
}
