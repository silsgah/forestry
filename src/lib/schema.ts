// ============================================================
// FC Ghana DMS — Drizzle ORM Schema
// ============================================================
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core';

// ── Users ──────────────────────────────────────────────────
export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  firstName: text('first_name').notNull(),
  lastName: text('last_name').notNull(),
  role: text('role', { 
    enum: ['admin', 'ceo', 'director', 'hod', 'secretary', 'officer', 'registry'] 
  }).notNull().default('officer'),
  departmentId: integer('department_id').references(() => departments.id),
  title: text('title'),
  phone: text('phone'),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// ── Departments ────────────────────────────────────────────
export const departments = sqliteTable('departments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  code: text('code').notNull().unique(),
  type: text('type', { 
    enum: ['division', 'department', 'unit'] 
  }).notNull(),
  parentId: integer('parent_id'),
  headUserId: integer('head_user_id'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// ── Documents ──────────────────────────────────────────────
export const documents = sqliteTable('documents', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  referenceNumber: text('reference_number').notNull().unique(),
  title: text('title').notNull(),
  type: text('type', {
    enum: ['memo', 'letter', 'report', 'minutes', 'circular', 'contract', 'permit', 'policy', 'invoice', 'other']
  }).notNull(),
  priority: text('priority', {
    enum: ['normal', 'urgent', 'confidential']
  }).notNull().default('normal'),
  subject: text('subject').notNull(),
  body: text('body'),
  status: text('status', {
    enum: ['draft', 'in_transit', 'pending_approval', 'approved', 'rejected', 'filed', 'archived']
  }).notNull().default('draft'),
  createdBy: integer('created_by').notNull().references(() => users.id),
  departmentId: integer('department_id').notNull().references(() => departments.id),
  fileName: text('file_name'),
  filePath: text('file_path'),
  fileSize: integer('file_size'),
  fileType: text('file_type'),
  tags: text('tags'),
  isConfidential: integer('is_confidential', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
  updatedAt: text('updated_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// ── Document Movements (routing trail) ─────────────────────
export const documentMovements = sqliteTable('document_movements', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  documentId: integer('document_id').notNull().references(() => documents.id),
  fromUserId: integer('from_user_id').notNull().references(() => users.id),
  fromDepartmentId: integer('from_department_id').references(() => departments.id),
  toUserId: integer('to_user_id').references(() => users.id),
  toDepartmentId: integer('to_department_id').references(() => departments.id),
  action: text('action', {
    enum: ['sent', 'forwarded', 'returned', 'approved', 'rejected', 'revision_requested', 'filed', 'archived']
  }).notNull(),
  comments: text('comments'),
  dueDate: text('due_date'),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  readAt: text('read_at'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// ── Document Approvals ─────────────────────────────────────
export const documentApprovals = sqliteTable('document_approvals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  documentId: integer('document_id').notNull().references(() => documents.id),
  stepOrder: integer('step_order').notNull(),
  approverId: integer('approver_id').notNull().references(() => users.id),
  status: text('status', {
    enum: ['pending', 'approved', 'rejected', 'revision_requested']
  }).notNull().default('pending'),
  comments: text('comments'),
  actedAt: text('acted_at'),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// ── Document Versions ──────────────────────────────────────
export const documentVersions = sqliteTable('document_versions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  documentId: integer('document_id').notNull().references(() => documents.id),
  versionNumber: integer('version_number').notNull(),
  filePath: text('file_path'),
  fileName: text('file_name'),
  uploadedBy: integer('uploaded_by').notNull().references(() => users.id),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});

// ── Notifications ──────────────────────────────────────────
export const notifications = sqliteTable('notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').notNull().references(() => users.id),
  type: text('type').notNull(),
  title: text('title').notNull(),
  message: text('message').notNull(),
  documentId: integer('document_id').references(() => documents.id),
  isRead: integer('is_read', { mode: 'boolean' }).notNull().default(false),
  createdAt: text('created_at').notNull().$defaultFn(() => new Date().toISOString()),
});
