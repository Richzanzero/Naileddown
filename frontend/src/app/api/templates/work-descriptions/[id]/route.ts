import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { description, price } = await request.json();

    const template = await prisma.workDescriptionTemplate.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!template || template.userId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    const updated = await prisma.workDescriptionTemplate.update({
      where: { id: parseInt(params.id) },
      data: { description, price },
    });

    return successResponse(updated);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update work description template error:', error);
    return errorResponse('Failed to update template', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const template = await prisma.workDescriptionTemplate.findUnique({
      where: { id: parseInt(params.id) },
    });

    if (!template || template.userId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    await prisma.workDescriptionTemplate.delete({
      where: { id: parseInt(params.id) },
    });

    return successResponse({ message: 'Template deleted' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete work description template error:', error);
    return errorResponse('Failed to delete template', 500);
  }
}

