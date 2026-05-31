// ============================================================
// FC Ghana DMS — Shared Type Definitions
// ============================================================

export type UserRole = 
  | 'admin'
  | 'ceo'
  | 'director'
  | 'hod'
  | 'secretary'
  | 'officer'
  | 'registry';

export type DepartmentType = 'division' | 'department' | 'unit';

export type DocumentType = 
  | 'memo'
  | 'letter'
  | 'report'
  | 'minutes'
  | 'circular'
  | 'contract'
  | 'permit'
  | 'policy'
  | 'invoice'
  | 'other';

export type DocumentPriority = 'normal' | 'urgent' | 'confidential';

export type DocumentStatus = 
  | 'draft'
  | 'in_transit'
  | 'pending_approval'
  | 'approved'
  | 'rejected'
  | 'filed'
  | 'archived';

export type MovementAction = 
  | 'sent'
  | 'forwarded'
  | 'returned'
  | 'approved'
  | 'rejected'
  | 'revision_requested'
  | 'filed'
  | 'archived';

export type ApprovalStatus = 
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'revision_requested';

// Database row types
export interface User {
  id: number;
  email: string;
  passwordHash: string;
  firstName: string;
  lastName: string;
  role: UserRole;
  departmentId: number | null;
  title: string | null;
  phone: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Department {
  id: number;
  name: string;
  code: string;
  type: DepartmentType;
  parentId: number | null;
  headUserId: number | null;
  createdAt: string;
}

export interface Document {
  id: number;
  referenceNumber: string;
  title: string;
  type: DocumentType;
  priority: DocumentPriority;
  subject: string;
  body: string | null;
  status: DocumentStatus;
  createdBy: number;
  departmentId: number;
  fileName: string | null;
  filePath: string | null;
  fileSize: number | null;
  fileType: string | null;
  tags: string | null;
  isConfidential: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentMovement {
  id: number;
  documentId: number;
  fromUserId: number;
  fromDepartmentId: number | null;
  toUserId: number | null;
  toDepartmentId: number | null;
  action: MovementAction;
  comments: string | null;
  dueDate: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
}

export interface DocumentApproval {
  id: number;
  documentId: number;
  stepOrder: number;
  approverId: number;
  status: ApprovalStatus;
  comments: string | null;
  actedAt: string | null;
  createdAt: string;
}

// Session / Auth types
export interface SessionPayload {
  userId: number;
  email: string;
  role: UserRole;
  firstName: string;
  lastName: string;
  departmentId: number | null;
  departmentName?: string;
  expiresAt: Date;
}

// UI / Component types
export interface StatCard {
  label: string;
  value: number;
  icon: string;
  color: string;
  href: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  roles?: UserRole[];
  badge?: number;
}
