import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    if (authUser.id !== userId) {
      return errorResponse('Unauthorized', 403);
    }

    const { notificationSettings } = await request.json();

    const user = await prisma.user.update({
      where: { id: userId },
      data: { notificationSettings },
      select: { notificationSettings: true },
    });

    return successResponse(user);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update notification settings error:', error);
    return errorResponse('Failed to update notification settings', 500);
  }
}

