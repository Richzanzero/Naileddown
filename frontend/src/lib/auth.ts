import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from './prisma';

export interface AuthUser {
  id: number;
  uuid: string;
  email: string;
  roles: string[];
}

export interface AuthResult {
  user: AuthUser | null;
  error: string | null;
}

export async function getAuthUser(request: NextRequest): Promise<AuthResult> {
  try {
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return { user: null, error: 'No token provided' };
    }

    const token = authHeader.split(' ')[1];
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: number;
      uuid: string;
      email: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, uuid: true, email: true, roles: true, isActive: true, isDeleted: true },
    });

    if (!user || !user.isActive || user.isDeleted) {
      return { user: null, error: 'User not found or inactive' };
    }

    return {
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        roles: user.roles as string[],
      },
      error: null,
    };
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return { user: null, error: 'Token expired' };
    }
    if (error instanceof jwt.JsonWebTokenError) {
      return { user: null, error: 'Invalid token' };
    }
    return { user: null, error: 'Authentication failed' };
  }
}

export async function requireAuth(request: NextRequest): Promise<AuthUser> {
  const { user, error } = await getAuthUser(request);
  
  if (!user) {
    throw new AuthError(error || 'Not authenticated', 401);
  }
  
  return user;
}

export async function optionalAuth(request: NextRequest): Promise<AuthUser | null> {
  const { user } = await getAuthUser(request);
  return user;
}

export function requireRole(user: AuthUser, ...roles: string[]): void {
  const hasRole = roles.some(role => user.roles.includes(role));
  if (!hasRole) {
    throw new AuthError('Insufficient permissions', 403);
  }
}

export class AuthError extends Error {
  status: number;
  
  constructor(message: string, status: number = 401) {
    super(message);
    this.status = status;
    this.name = 'AuthError';
  }
}

export function generateTokens(user: { id: number; uuid: string; email: string }) {
  const accessToken = jwt.sign(
    { userId: user.id, uuid: user.uuid, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const refreshToken = jwt.sign(
    { userId: user.id, uuid: user.uuid },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );

  return { accessToken, refreshToken };
}

export function errorResponse(message: string, status: number = 500) {
  return Response.json({ error: { message } }, { status });
}

export function successResponse(data: any, status: number = 200) {
  return Response.json(data, { status });
}

