import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const notification = await prisma.notification.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!notification || notification.actionedToId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.notification.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Notification deleted' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete notification error:', error);
    return errorResponse('Failed to delete notification', 500);
  }
}

