// ============================================================
// FC Ghana DMS — Auth Server Actions
// ============================================================
'use server';

import { redirect } from 'next/navigation';
import { compareSync } from 'bcryptjs';
import { eq } from 'drizzle-orm';
import db from '@/lib/db';
import { users, departments } from '@/lib/schema';
import { createSession, deleteSession } from '@/lib/auth';
import type { SessionPayload } from '@/types';

export interface LoginState {
  error?: string;
  message?: string;
}

export async function loginAction(
  prevState: LoginState | undefined,
  formData: FormData
): Promise<LoginState> {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  // Find user by email
  const user = db.select().from(users).where(eq(users.email, email)).get();

  if (!user) {
    return { error: 'Invalid email or password.' };
  }

  if (!user.isActive) {
    return { error: 'Your account has been deactivated. Contact your administrator.' };
  }

  // Verify password
  const isValid = compareSync(password, user.passwordHash);
  if (!isValid) {
    return { error: 'Invalid email or password.' };
  }

  // Get department name
  let departmentName = '';
  if (user.departmentId) {
    const dept = db.select().from(departments).where(eq(departments.id, user.departmentId)).get();
    departmentName = dept?.name || '';
  }

  // Create session
  const sessionPayload: SessionPayload = {
    userId: user.id,
    email: user.email,
    role: user.role as SessionPayload['role'],
    firstName: user.firstName,
    lastName: user.lastName,
    departmentId: user.departmentId,
    departmentName,
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
  };

  await createSession(sessionPayload);
  redirect('/dashboard');
}

export async function logoutAction(): Promise<void> {
  await deleteSession();
  redirect('/login');
}
