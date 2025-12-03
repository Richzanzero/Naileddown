import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    await prisma.notification.updateMany({
      where: { actionedToId: authUser.id, markAsRead: false },
      data: { markAsRead: true },
    });

    return successResponse({ message: 'All notifications marked as read' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Mark all as read error:', error);
    return errorResponse('Failed to mark all as read', 500);
  }
}

