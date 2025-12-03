import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string; addressId: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    if (authUser.id !== userId) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.address.delete({
      where: { id: parseInt(params.addressId) },
    });

    return successResponse({ message: 'Address deleted successfully' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete address error:', error);
    return errorResponse('Failed to delete address', 500);
  }
}

