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
      data: { status: 'rejected' },
    });

    return successResponse(updated);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Reject connection error:', error);
    return errorResponse('Failed to reject connection', 500);
  }
}

