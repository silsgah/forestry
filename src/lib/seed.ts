// ============================================================
// FC Ghana DMS — Database Seed Script
// Creates all FC departments and demo users
// Run: npx tsx src/lib/seed.ts
// ============================================================
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { hashSync } from 'bcryptjs';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'forestry.db');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const sqlite = new Database(DB_PATH);
sqlite.pragma('journal_mode = WAL');
sqlite.pragma('foreign_keys = ON');
const db = drizzle(sqlite, { schema });

// ── Create tables ──────────────────────────────────────────
sqlite.exec(`
  CREATE TABLE IF NOT EXISTS departments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    type TEXT NOT NULL CHECK(type IN ('division','department','unit')),
    parent_id INTEGER,
    head_user_id INTEGER,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'officer' CHECK(role IN ('admin','ceo','director','hod','secretary','officer','registry')),
    department_id INTEGER REFERENCES departments(id),
    title TEXT,
    phone TEXT,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    reference_number TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('memo','letter','report','minutes','circular','contract','permit','policy','invoice','other')),
    priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('normal','urgent','confidential')),
    subject TEXT NOT NULL,
    body TEXT,
    status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','in_transit','pending_approval','approved','rejected','filed','archived')),
    created_by INTEGER NOT NULL REFERENCES users(id),
    department_id INTEGER NOT NULL REFERENCES departments(id),
    file_name TEXT,
    file_path TEXT,
    file_size INTEGER,
    file_type TEXT,
    tags TEXT,
    is_confidential INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS document_movements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL REFERENCES documents(id),
    from_user_id INTEGER NOT NULL REFERENCES users(id),
    from_department_id INTEGER REFERENCES departments(id),
    to_user_id INTEGER REFERENCES users(id),
    to_department_id INTEGER REFERENCES departments(id),
    action TEXT NOT NULL CHECK(action IN ('sent','forwarded','returned','approved','rejected','revision_requested','filed','archived')),
    comments TEXT,
    due_date TEXT,
    is_read INTEGER NOT NULL DEFAULT 0,
    read_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS document_approvals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL REFERENCES documents(id),
    step_order INTEGER NOT NULL,
    approver_id INTEGER NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected','revision_requested')),
    comments TEXT,
    acted_at TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS document_versions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    document_id INTEGER NOT NULL REFERENCES documents(id),
    version_number INTEGER NOT NULL,
    file_path TEXT,
    file_name TEXT,
    uploaded_by INTEGER NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    document_id INTEGER REFERENCES documents(id),
    is_read INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

console.log('✓ Tables created');

// ── Seed Departments ───────────────────────────────────────
const deptData = [
  { name: 'Office of the CEO', code: 'CEO', type: 'department' as const },
  { name: 'Forest Services Division', code: 'FSD', type: 'division' as const },
  { name: 'Wildlife Division', code: 'WD', type: 'division' as const },
  { name: 'Timber Industry Development Division', code: 'TIDD', type: 'division' as const },
  { name: 'Resource Management Support Centre', code: 'RMSC', type: 'unit' as const },
  { name: 'Forestry Commission Training Centre', code: 'FCTC', type: 'unit' as const },
  { name: 'Finance & Administration', code: 'FIN', type: 'department' as const },
  { name: 'Human Resources', code: 'HR', type: 'department' as const },
  { name: 'Legal Department', code: 'LEGAL', type: 'department' as const },
  { name: 'Business Planning', code: 'BPD', type: 'department' as const },
  { name: 'General Services', code: 'GSD', type: 'department' as const },
  { name: 'Timber Validation Department', code: 'TVD', type: 'department' as const },
  { name: 'ICT Department', code: 'ICT', type: 'department' as const },
  { name: 'Public Affairs', code: 'PA', type: 'department' as const },
];

for (const dept of deptData) {
  db.insert(schema.departments).values(dept).onConflictDoNothing().run();
}
console.log('✓ Departments seeded');

// ── Seed Users ─────────────────────────────────────────────
const defaultPassword = hashSync('password123', 10);
const now = new Date().toISOString();

const userData = [
  { email: 'admin@fcghana.gov.gh', firstName: 'System', lastName: 'Administrator', role: 'admin' as const, departmentId: 13, title: 'System Administrator' },
  { email: 'ceo@fcghana.gov.gh', firstName: 'John', lastName: 'Allotey', role: 'ceo' as const, departmentId: 1, title: 'Chief Executive Officer' },
  { email: 'director.fsd@fcghana.gov.gh', firstName: 'Musah', lastName: 'Abu-Juam', role: 'director' as const, departmentId: 2, title: 'Director, Forest Services' },
  { email: 'director.wd@fcghana.gov.gh', firstName: 'Nana', lastName: 'Kofi Adu-Nsiah', role: 'director' as const, departmentId: 3, title: 'Director, Wildlife' },
  { email: 'director.tidd@fcghana.gov.gh', firstName: 'Daniel', lastName: 'Nsowah', role: 'director' as const, departmentId: 4, title: 'Director, TIDD' },
  { email: 'hod.finance@fcghana.gov.gh', firstName: 'Abena', lastName: 'Mensah', role: 'hod' as const, departmentId: 7, title: 'Head of Finance' },
  { email: 'hod.hr@fcghana.gov.gh', firstName: 'Kwesi', lastName: 'Boateng', role: 'hod' as const, departmentId: 8, title: 'Head of HR' },
  { email: 'hod.legal@fcghana.gov.gh', firstName: 'Efua', lastName: 'Owusu-Ankomah', role: 'hod' as const, departmentId: 9, title: 'Head of Legal' },
  { email: 'hod.ict@fcghana.gov.gh', firstName: 'Kofi', lastName: 'Asante', role: 'hod' as const, departmentId: 13, title: 'Head of ICT' },
  { email: 'secretary@fcghana.gov.gh', firstName: 'Ama', lastName: 'Darkwa', role: 'secretary' as const, departmentId: 1, title: 'Commission Secretary' },
  { email: 'officer.fsd@fcghana.gov.gh', firstName: 'Emmanuel', lastName: 'Tetteh', role: 'officer' as const, departmentId: 2, title: 'Forest Officer' },
  { email: 'officer.wd@fcghana.gov.gh', firstName: 'Patience', lastName: 'Adjei', role: 'officer' as const, departmentId: 3, title: 'Wildlife Officer' },
  { email: 'registry@fcghana.gov.gh', firstName: 'Grace', lastName: 'Ampofo', role: 'registry' as const, departmentId: 11, title: 'Registry Officer' },
  { email: 'officer.fin@fcghana.gov.gh', firstName: 'Samuel', lastName: 'Osei', role: 'officer' as const, departmentId: 7, title: 'Accounts Officer' },
  { email: 'officer.legal@fcghana.gov.gh', firstName: 'Akua', lastName: 'Manu', role: 'officer' as const, departmentId: 9, title: 'Legal Officer' },
];

for (const user of userData) {
  db.insert(schema.users).values({
    ...user,
    passwordHash: defaultPassword,
    createdAt: now,
    updatedAt: now,
  }).onConflictDoNothing().run();
}
console.log('✓ Users seeded');

// ── Seed Sample Documents ──────────────────────────────────
const sampleDocs = [
  {
    referenceNumber: 'FC/FSD/2026/00001',
    title: 'Annual Forest Reserve Assessment Report 2026',
    type: 'report' as const,
    priority: 'normal' as const,
    subject: 'Submission of the annual forest reserve assessment for Q1 2026',
    body: 'Please find attached the comprehensive assessment report covering all designated forest reserves under the Forest Services Division for the first quarter of 2026. The report includes findings on biodiversity indices, encroachment incidents, reforestation progress, and community engagement activities.',
    status: 'pending_approval' as const,
    createdBy: 3,
    departmentId: 2,
    tags: 'assessment,forest,reserves,annual',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    referenceNumber: 'FC/CEO/2026/00002',
    title: 'Circular on New Document Management Policy',
    type: 'circular' as const,
    priority: 'urgent' as const,
    subject: 'Implementation of Paperless Document Management System',
    body: 'This circular is to inform all staff of the Forestry Commission of Ghana about the implementation of a new paperless document management system effective immediately. All departments are required to transition to the digital platform for all official correspondence, approvals, and document filing.',
    status: 'approved' as const,
    createdBy: 2,
    departmentId: 1,
    tags: 'circular,policy,digital,paperless',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    referenceNumber: 'FC/LEGAL/2026/00003',
    title: 'Contract Review — Timber Export Agreement',
    type: 'contract' as const,
    priority: 'confidential' as const,
    subject: 'Legal review of timber export agreement with West Africa Trading Co.',
    body: 'The Legal Department has completed the review of the proposed timber export agreement. Several clauses require amendment before signing. Key concerns include liability provisions, payment terms, and environmental compliance requirements.',
    status: 'in_transit' as const,
    createdBy: 8,
    departmentId: 9,
    tags: 'contract,timber,export,legal',
    isConfidential: true,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    referenceNumber: 'FC/FIN/2026/00004',
    title: 'Q1 2026 Budget Utilization Report',
    type: 'report' as const,
    priority: 'normal' as const,
    subject: 'Financial performance and budget utilization for Q1 2026',
    body: 'The Finance & Administration department submits the quarterly budget utilization report for Q1 2026. Total expenditure stands at 82% of the allocated budget. Key variances include higher-than-expected field operations costs and underspending on capital equipment.',
    status: 'draft' as const,
    createdBy: 6,
    departmentId: 7,
    tags: 'budget,finance,quarterly',
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    referenceNumber: 'FC/WD/2026/00005',
    title: 'Memo: Wildlife Protection Task Force Update',
    type: 'memo' as const,
    priority: 'urgent' as const,
    subject: 'Status update on the anti-poaching task force operations',
    body: 'This memo provides an update on the Wildlife Protection Task Force operations in the Western Region. Increased patrols have led to a 30% reduction in poaching incidents. However, additional resources are needed for the Kakum National Park corridor.',
    status: 'in_transit' as const,
    createdBy: 4,
    departmentId: 3,
    tags: 'wildlife,protection,poaching,memo',
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
];

for (const doc of sampleDocs) {
  db.insert(schema.documents).values(doc).onConflictDoNothing().run();
}
console.log('✓ Sample documents seeded');

// ── Seed Sample Movements ──────────────────────────────────
const sampleMovements = [
  // Report sent from FSD Director to CEO
  { documentId: 1, fromUserId: 3, fromDepartmentId: 2, toUserId: 2, toDepartmentId: 1, action: 'sent' as const, comments: 'Submitted for your review and approval, Sir.', createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  // Circular approved by CEO
  { documentId: 2, fromUserId: 2, fromDepartmentId: 1, toUserId: 10, toDepartmentId: 1, action: 'approved' as const, comments: 'Approved. Please circulate to all departments.', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(), isRead: true },
  // Circular forwarded by Secretary to all
  { documentId: 2, fromUserId: 10, fromDepartmentId: 1, toDepartmentId: 2, action: 'forwarded' as const, comments: 'As directed by the CEO. For your information and compliance.', createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000 + 3600000).toISOString() },
  // Contract sent from Legal to TIDD Director
  { documentId: 3, fromUserId: 8, fromDepartmentId: 9, toUserId: 5, toDepartmentId: 4, action: 'sent' as const, comments: 'Please review the amended clauses before signing.', createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString() },
  // Memo sent from WD Director to CEO
  { documentId: 5, fromUserId: 4, fromDepartmentId: 3, toUserId: 2, toDepartmentId: 1, action: 'sent' as const, comments: 'For your information and consideration for additional resource allocation.', createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString() },
];

for (const movement of sampleMovements) {
  db.insert(schema.documentMovements).values(movement).onConflictDoNothing().run();
}
console.log('✓ Sample movements seeded');

// ── Seed Sample Approvals ──────────────────────────────────
const sampleApprovals = [
  // Report approval chain: Director → CEO
  { documentId: 1, stepOrder: 1, approverId: 3, status: 'approved' as const, comments: 'Report reviewed and endorsed.', actedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString() },
  { documentId: 1, stepOrder: 2, approverId: 2, status: 'pending' as const },
];

for (const approval of sampleApprovals) {
  db.insert(schema.documentApprovals).values(approval).onConflictDoNothing().run();
}
console.log('✓ Sample approvals seeded');

// ── Seed Sample Notifications ──────────────────────────────
const sampleNotifications = [
  { userId: 2, type: 'approval_request', title: 'Approval Required', message: 'Forest Reserve Assessment Report awaiting your approval', documentId: 1 },
  { userId: 5, type: 'document_received', title: 'Document Received', message: 'Contract Review from Legal Department', documentId: 3 },
  { userId: 2, type: 'document_received', title: 'Memo Received', message: 'Wildlife Protection Task Force Update from WD', documentId: 5 },
  { userId: 10, type: 'document_forwarded', title: 'Action Required', message: 'Circular approved by CEO — please distribute', documentId: 2, isRead: true },
];

for (const notification of sampleNotifications) {
  db.insert(schema.notifications).values(notification).onConflictDoNothing().run();
}
console.log('✓ Notifications seeded');

console.log('\n🌳 FC Ghana DMS database seeded successfully!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('Demo Credentials (all passwords: password123):');
console.log('  CEO:       ceo@fcghana.gov.gh');
console.log('  Director:  director.fsd@fcghana.gov.gh');
console.log('  HOD:       hod.finance@fcghana.gov.gh');
console.log('  Secretary: secretary@fcghana.gov.gh');
console.log('  Officer:   officer.fsd@fcghana.gov.gh');
console.log('  Registry:  registry@fcghana.gov.gh');
console.log('  Admin:     admin@fcghana.gov.gh');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

sqlite.close();
