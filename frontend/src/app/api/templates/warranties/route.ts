import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const templates = await prisma.warrantyTemplate.findMany({
      where: { userId: authUser.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(templates);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List warranty templates error:', error);
    return errorResponse('Failed to list templates', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { description, conditions } = await request.json();

    const template = await prisma.warrantyTemplate.create({
      data: {
        userId: authUser.id,
        description,
        conditions,
      },
    });

    return successResponse(template, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create warranty template error:', error);
    return errorResponse('Failed to create template', 500);
  }
}

