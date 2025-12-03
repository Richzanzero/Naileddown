import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const connection = await prisma.userConnection.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!connection || (connection.originatorId !== authUser.id && connection.recipientId !== authUser.id)) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.userConnection.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Connection removed' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete connection error:', error);
    return errorResponse('Failed to delete connection', 500);
  }
}

