import "server-only";
import { NextRequest, NextResponse } from 'next/server';
import User from '../api/user/model';
import { connectDB } from '../_lib/db';
import { verifyAuth, UserRole, VerifiedAuth, FailedAuth } from './auth';

export type ActiveAuthResult = VerifiedAuth | FailedAuth;

// Verifies JWT AND confirms user is still active (not banned). Use on write endpoints.
export async function verifyActiveAuth(
  req: NextRequest,
  allowedRoles?: UserRole[]
): Promise<ActiveAuthResult> {
  const result = verifyAuth(req, allowedRoles);
  if (!result.ok) return result;

  await connectDB();
  const user = await User.findById(result.userId).select('status type');
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json({ error: 'User not found' }, { status: 401 }),
    };
  }
  if (user.status === 'banned') {
    return {
      ok: false,
      response: NextResponse.json(
        { error: 'Account banned' },
        { status: 403 }
      ),
    };
  }
  return result;
}
