import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const template = await prisma.exclusionTemplate.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!template || template.userId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.exclusionTemplate.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Template deleted' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete exclusion template error:', error);
    return errorResponse('Failed to delete template', 500);
  }
}

