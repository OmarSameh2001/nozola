import "server-only"

import { NextRequest, NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-this';

export type UserRole = 'user' | 'owner' | 'admin';

export interface AuthPayload {
  id: string;
  type: UserRole;
  iat: number;
  exp: number;
}

export interface VerifiedAuth {
  ok: true;
  userId: string;
  userType: UserRole;
}

export interface FailedAuth {
  ok: false;
  response: NextResponse;
}

export type AuthResult = VerifiedAuth | FailedAuth;

function unauthorized(message: string, status = 401): FailedAuth {
  return { ok: false, response: NextResponse.json({ error: message }, { status }) };
}

export function verifyAuth(req: NextRequest, allowedRoles?: UserRole[]): AuthResult {
  const token = req.headers.get('authorization')?.replace('Bearer ', '');
  if (!token) return unauthorized('No token provided');

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as AuthPayload;

    if (allowedRoles && !allowedRoles.includes(decoded.type)) {
      return unauthorized('Insufficient permissions', 403);
    }

    return { ok: true, userId: decoded.id, userType: decoded.type };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) return unauthorized('Token expired');
    if (error instanceof jwt.JsonWebTokenError) return unauthorized('Invalid token');
    return unauthorized('Authentication failed');
  }
}

export async function authMiddleware(req: NextRequest) {
  const result = verifyAuth(req);
  if (!result.ok) return result.response;

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-user-id', result.userId);
  requestHeaders.set('x-user-type', result.userType);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export async function adminMiddleware(req: NextRequest) {
  const result = verifyAuth(req, ['admin']);
  if (!result.ok) return result.response;

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-user-id', result.userId);
  requestHeaders.set('x-user-type', result.userType);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export async function ownerMiddleware(req: NextRequest) {
  const result = verifyAuth(req, ['owner', 'admin']);
  if (!result.ok) return result.response;

  const requestHeaders = new Headers(req.headers);
  requestHeaders.set('x-user-id', result.userId);
  requestHeaders.set('x-user-type', result.userType);
  return NextResponse.next({ request: { headers: requestHeaders } });
}
