// ============================================================
// FC Ghana DMS — Document Server Actions
// ============================================================
'use server';

import { revalidatePath } from 'next/cache';
import { eq, desc, and, or, count } from 'drizzle-orm';
import db from '@/lib/db';
import { documents, users, departments, documentMovements, documentApprovals } from '@/lib/schema';
import { getSession } from '@/lib/auth';
import { generateReferenceNumber } from '@/lib/utils';

export async function getDashboardStats() {
  const session = await getSession();
  if (!session) return null;
  const userId = session.userId;

  const pendingApprovals = db.select({ count: count() }).from(documentApprovals)
    .where(and(eq(documentApprovals.approverId, userId), eq(documentApprovals.status, 'pending'))).get();
  const inboxCount = db.select({ count: count() }).from(documentMovements)
    .where(and(eq(documentMovements.toUserId, userId), eq(documentMovements.isRead, false))).get();
  const sentCount = db.select({ count: count() }).from(documentMovements)
    .where(eq(documentMovements.fromUserId, userId)).get();
  const totalDocs = (session.role === 'admin' || session.role === 'ceo')
    ? db.select({ count: count() }).from(documents).get()
    : db.select({ count: count() }).from(documents)
        .where(or(eq(documents.createdBy, userId), session.departmentId ? eq(documents.departmentId, session.departmentId) : undefined)).get();

  return {
    pendingApprovals: pendingApprovals?.count || 0,
    inboxCount: inboxCount?.count || 0,
    sentCount: sentCount?.count || 0,
    totalDocuments: totalDocs?.count || 0,
  };
}

export async function getRecentActivity() {
  const session = await getSession();
  if (!session) return [];
  return db.select({
    id: documentMovements.id, action: documentMovements.action, comments: documentMovements.comments,
    createdAt: documentMovements.createdAt, isRead: documentMovements.isRead,
    documentId: documentMovements.documentId, docTitle: documents.title,
    docRef: documents.referenceNumber, docType: documents.type, docPriority: documents.priority,
    fromFirstName: users.firstName, fromLastName: users.lastName,
  }).from(documentMovements)
    .innerJoin(documents, eq(documentMovements.documentId, documents.id))
    .innerJoin(users, eq(documentMovements.fromUserId, users.id))
    .where(or(eq(documentMovements.toUserId, session.userId),
      session.departmentId ? eq(documentMovements.toDepartmentId, session.departmentId) : undefined))
    .orderBy(desc(documentMovements.createdAt)).limit(10).all();
}

export async function getDocuments() {
  const session = await getSession();
  if (!session) return [];
  return db.select({
    id: documents.id, referenceNumber: documents.referenceNumber, title: documents.title,
    type: documents.type, priority: documents.priority, subject: documents.subject,
    status: documents.status, createdBy: documents.createdBy, departmentId: documents.departmentId,
    tags: documents.tags, isConfidential: documents.isConfidential, createdAt: documents.createdAt,
    updatedAt: documents.updatedAt, creatorFirstName: users.firstName, creatorLastName: users.lastName,
    departmentName: departments.name, departmentCode: departments.code,
  }).from(documents)
    .innerJoin(users, eq(documents.createdBy, users.id))
    .innerJoin(departments, eq(documents.departmentId, departments.id))
    .orderBy(desc(documents.createdAt)).all();
}

export async function getDocument(id: number) {
  const session = await getSession();
  if (!session) return null;
  return db.select({
    id: documents.id, referenceNumber: documents.referenceNumber, title: documents.title,
    type: documents.type, priority: documents.priority, subject: documents.subject,
    body: documents.body, status: documents.status, createdBy: documents.createdBy,
    departmentId: documents.departmentId, fileName: documents.fileName, filePath: documents.filePath,
    fileSize: documents.fileSize, fileType: documents.fileType, tags: documents.tags,
    isConfidential: documents.isConfidential, createdAt: documents.createdAt, updatedAt: documents.updatedAt,
    creatorFirstName: users.firstName, creatorLastName: users.lastName, creatorEmail: users.email,
    creatorTitle: users.title, departmentName: departments.name, departmentCode: departments.code,
  }).from(documents)
    .innerJoin(users, eq(documents.createdBy, users.id))
    .innerJoin(departments, eq(documents.departmentId, departments.id))
    .where(eq(documents.id, id)).get();
}

export async function getDocumentMovements(documentId: number) {
  const movs = db.select({
    id: documentMovements.id, action: documentMovements.action, comments: documentMovements.comments,
    createdAt: documentMovements.createdAt, isRead: documentMovements.isRead, dueDate: documentMovements.dueDate,
    fromUserId: documentMovements.fromUserId, toUserId: documentMovements.toUserId,
    toDepartmentId: documentMovements.toDepartmentId, fromFirstName: users.firstName,
    fromLastName: users.lastName, fromTitle: users.title,
  }).from(documentMovements)
    .innerJoin(users, eq(documentMovements.fromUserId, users.id))
    .where(eq(documentMovements.documentId, documentId))
    .orderBy(desc(documentMovements.createdAt)).all();

  return movs.map((m) => {
    let toName = '', toDeptName = '';
    if (m.toUserId) {
      const u = db.select({ firstName: users.firstName, lastName: users.lastName }).from(users).where(eq(users.id, m.toUserId)).get();
      if (u) toName = `${u.firstName} ${u.lastName}`;
    }
    if (m.toDepartmentId) {
      const d = db.select({ name: departments.name }).from(departments).where(eq(departments.id, m.toDepartmentId)).get();
      if (d) toDeptName = d.name;
    }
    return { ...m, toName, toDeptName };
  });
}

export async function getDocumentApprovals(documentId: number) {
  return db.select({
    id: documentApprovals.id, stepOrder: documentApprovals.stepOrder, status: documentApprovals.status,
    comments: documentApprovals.comments, actedAt: documentApprovals.actedAt, createdAt: documentApprovals.createdAt,
    approverFirstName: users.firstName, approverLastName: users.lastName, approverTitle: users.title,
  }).from(documentApprovals)
    .innerJoin(users, eq(documentApprovals.approverId, users.id))
    .where(eq(documentApprovals.documentId, documentId))
    .orderBy(documentApprovals.stepOrder).all();
}

export async function createDocument(formData: FormData) {
  const session = await getSession();
  if (!session) return { error: 'Not authenticated' };

  const title = formData.get('title') as string;
  const type = formData.get('type') as string;
  const priority = formData.get('priority') as string;
  const subject = formData.get('subject') as string;
  const body = formData.get('body') as string;
  const tags = formData.get('tags') as string;
  const isConfidential = formData.get('isConfidential') === 'true';

  if (!title || !type || !subject) return { error: 'Title, type, and subject are required.' };

  const dept = session.departmentId
    ? db.select({ code: departments.code }).from(departments).where(eq(departments.id, session.departmentId)).get()
    : null;
  const lastDoc = db.select({ referenceNumber: documents.referenceNumber }).from(documents).orderBy(desc(documents.id)).limit(1).get();
  let seq = 1;
  if (lastDoc?.referenceNumber) { const p = lastDoc.referenceNumber.split('/'); seq = parseInt(p[p.length - 1]) + 1; }

  const now = new Date().toISOString();
  const result = db.insert(documents).values({
    referenceNumber: generateReferenceNumber(dept?.code || 'GEN', seq),
    title, type: type as any, priority: (priority || 'normal') as any, subject,
    body: body || null, status: 'draft', createdBy: session.userId,
    departmentId: session.departmentId || 1, tags: tags || null, isConfidential,
    createdAt: now, updatedAt: now,
  }).returning({ id: documents.id }).get();

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/documents');
  return { success: true, documentId: result.id };
}

export async function getInboxDocuments() {
  const session = await getSession();
  if (!session) return [];
  return db.select({
    movementId: documentMovements.id, action: documentMovements.action, comments: documentMovements.comments,
    isRead: documentMovements.isRead, movementDate: documentMovements.createdAt, dueDate: documentMovements.dueDate,
    documentId: documents.id, docTitle: documents.title, docRef: documents.referenceNumber,
    docType: documents.type, docPriority: documents.priority, docSubject: documents.subject,
    docStatus: documents.status, fromFirstName: users.firstName, fromLastName: users.lastName,
    fromTitle: users.title, fromDeptName: departments.name,
  }).from(documentMovements)
    .innerJoin(documents, eq(documentMovements.documentId, documents.id))
    .innerJoin(users, eq(documentMovements.fromUserId, users.id))
    .leftJoin(departments, eq(documentMovements.fromDepartmentId, departments.id))
    .where(or(eq(documentMovements.toUserId, session.userId),
      session.departmentId ? eq(documentMovements.toDepartmentId, session.departmentId) : undefined))
    .orderBy(desc(documentMovements.createdAt)).all();
}

export async function getSentDocuments() {
  const session = await getSession();
  if (!session) return [];
  const movs = db.select({
    movementId: documentMovements.id, action: documentMovements.action, isRead: documentMovements.isRead,
    movementDate: documentMovements.createdAt, documentId: documents.id, docTitle: documents.title,
    docRef: documents.referenceNumber, docType: documents.type, docPriority: documents.priority,
    docStatus: documents.status, toUserId: documentMovements.toUserId, toDepartmentId: documentMovements.toDepartmentId,
  }).from(documentMovements)
    .innerJoin(documents, eq(documentMovements.documentId, documents.id))
    .where(eq(documentMovements.fromUserId, session.userId))
    .orderBy(desc(documentMovements.createdAt)).all();

  return movs.map((m) => {
    let toName = '', toDeptName = '';
    if (m.toUserId) { const u = db.select({ firstName: users.firstName, lastName: users.lastName }).from(users).where(eq(users.id, m.toUserId)).get(); if (u) toName = `${u.firstName} ${u.lastName}`; }
    if (m.toDepartmentId) { const d = db.select({ name: departments.name }).from(departments).where(eq(departments.id, m.toDepartmentId)).get(); if (d) toDeptName = d.name; }
    return { ...m, toName, toDeptName };
  });
}

export async function getPendingApprovals() {
  const session = await getSession();
  if (!session) return [];
  return db.select({
    approvalId: documentApprovals.id, stepOrder: documentApprovals.stepOrder,
    approvalStatus: documentApprovals.status, approvalCreatedAt: documentApprovals.createdAt,
    documentId: documents.id, docTitle: documents.title, docRef: documents.referenceNumber,
    docType: documents.type, docPriority: documents.priority, docSubject: documents.subject,
    creatorFirstName: users.firstName, creatorLastName: users.lastName, creatorTitle: users.title,
    deptName: departments.name,
  }).from(documentApprovals)
    .innerJoin(documents, eq(documentApprovals.documentId, documents.id))
    .innerJoin(users, eq(documents.createdBy, users.id))
    .innerJoin(departments, eq(documents.departmentId, departments.id))
    .where(and(eq(documentApprovals.approverId, session.userId), eq(documentApprovals.status, 'pending')))
    .orderBy(desc(documentApprovals.createdAt)).all();
}

export async function getDepartments() { return db.select().from(departments).orderBy(departments.name).all(); }

export async function getUsers() {
  const all = db.select({
    id: users.id, email: users.email, firstName: users.firstName, lastName: users.lastName,
    role: users.role, departmentId: users.departmentId, title: users.title, isActive: users.isActive, createdAt: users.createdAt,
  }).from(users).orderBy(users.firstName).all();
  return all.map((u) => {
    let departmentName = '';
    if (u.departmentId) { const d = db.select({ name: departments.name }).from(departments).where(eq(departments.id, u.departmentId)).get(); departmentName = d?.name || ''; }
    return { ...u, departmentName };
  });
}
