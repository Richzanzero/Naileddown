import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const templates = await prisma.workDescriptionTemplate.findMany({
      where: { userId: authUser.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(templates);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List work description templates error:', error);
    return errorResponse('Failed to list templates', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { description, price } = await request.json();

    const template = await prisma.workDescriptionTemplate.create({
      data: {
        userId: authUser.id,
        description,
        price: price || 0,
      },
    });

    return successResponse(template, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create work description template error:', error);
    return errorResponse('Failed to create template', 500);
  }
}

