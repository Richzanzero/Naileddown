import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { optionalAuth, requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await optionalAuth(request);
    const { id } = params;

    const classified = await prisma.classified.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { uuid: id },
        ],
      },
      include: {
        user: {
          select: { firstName: true, lastName: true, profileImage: true },
        },
        quotes: authUser ? {
          where: { userId: authUser.id },
        } : false,
        interests: authUser ? {
          where: { userId: authUser.id },
        } : false,
      },
    });

    if (!classified) {
      return errorResponse('Classified not found', 404);
    }

    return successResponse(classified);
  } catch (error) {
    console.error('Get classified error:', error);
    return errorResponse('Failed to get classified', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { title, type, details, budget, timeline, address, images, documents, status } = await request.json();

    const classified = await prisma.classified.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!classified || classified.userId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    const updated = await prisma.classified.update({
      where: { id: parseInt(params.id) },
      data: { title, type, details, budget, timeline, address, images, documents, status },
    });

    return successResponse(updated);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update classified error:', error);
    return errorResponse('Failed to update classified', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const classified = await prisma.classified.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!classified || classified.userId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.classified.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Classified deleted successfully' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete classified error:', error);
    return errorResponse('Failed to delete classified', 500);
  }
}

