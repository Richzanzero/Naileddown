import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { jobId: string } }
) {
  try {
    const authUser = await requireAuth(request);

    await prisma.notification.updateMany({
      where: {
        actionedToId: authUser.id,
        jobId: parseInt(params.jobId),
        markAsRead: false,
      },
      data: { markAsRead: true },
    });

    return successResponse({ message: 'Contract notifications marked as read' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Mark contract notifications as read error:', error);
    return errorResponse('Failed to mark as read', 500);
  }
}

