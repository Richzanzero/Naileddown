import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);

    const notification = await prisma.notification.update({
      where: { id: parseInt(params.id) },
      data: { markAsRead: true },
    });

    return successResponse(notification);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Mark as read error:', error);
    return errorResponse('Failed to mark as read', 500);
  }
}

