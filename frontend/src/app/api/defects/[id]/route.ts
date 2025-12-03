import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);

    const defect = await prisma.defect.findFirst({
      where: {
        OR: [
          { id: parseInt(params.id) || 0 },
          { uuid: params.id },
        ],
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
        job: {
          select: { uuid: true, jobNickName: true },
        },
        replies: {
          include: {
            addedBy: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!defect) {
      return errorResponse('Defect not found', 404);
    }

    return successResponse(defect);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get defect error:', error);
    return errorResponse('Failed to get defect', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const defect = await prisma.defect.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!defect) {
      return errorResponse('Defect not found', 404);
    }

    // Only creator or admin can delete
    if (defect.addedById !== authUser.id && !authUser.roles.includes('ROLE_ADMIN')) {
      return errorResponse('Unauthorized', 403);
    }

    // Delete replies first
    await prisma.defect.deleteMany({
      where: { repOfId: parseInt(params.id) },
    });

    await prisma.defect.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Defect deleted successfully' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete defect error:', error);
    return errorResponse('Failed to delete defect', 500);
  }
}

