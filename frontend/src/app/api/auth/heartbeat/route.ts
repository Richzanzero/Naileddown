import { NextRequest } from 'next/server';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const user = await requireAuth(request);
    return successResponse({ authenticated: true, user });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    return errorResponse('Authentication failed', 401);
  }
}

