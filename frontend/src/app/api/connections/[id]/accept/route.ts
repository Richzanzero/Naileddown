import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const connection = await prisma.userConnection.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!connection || connection.recipientId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    const updated = await prisma.userConnection.update({
      where: { id: parseInt(params.id) },
      data: { status: 'connected' },
    });

    // Notify originator
    await prisma.notification.create({
      data: {
        type: 'connection_accepted',
        description: 'Your connection request was accepted',
        link: '/connections',
        actionedById: authUser.id,
        actionedToId: connection.originatorId,
      },
    });

    return successResponse(updated);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Accept connection error:', error);
    return errorResponse('Failed to accept connection', 500);
  }
}

