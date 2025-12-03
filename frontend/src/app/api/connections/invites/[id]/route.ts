import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const invite = await prisma.invite.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!invite || invite.inviterId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.invite.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Invite deleted' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete invite error:', error);
    return errorResponse('Failed to delete invite', 500);
  }
}

