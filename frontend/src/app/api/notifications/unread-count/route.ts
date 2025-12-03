import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const count = await prisma.notification.count({
      where: { actionedToId: authUser.id, markAsRead: false },
    });

    return successResponse({ count });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get unread count error:', error);
    return errorResponse('Failed to get unread count', 500);
  }
}

