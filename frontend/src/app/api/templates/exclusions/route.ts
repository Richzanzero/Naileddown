import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const templates = await prisma.exclusionTemplate.findMany({
      where: { userId: authUser.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(templates);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List exclusion templates error:', error);
    return errorResponse('Failed to list templates', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { exclusion } = await request.json();

    const template = await prisma.exclusionTemplate.create({
      data: {
        userId: authUser.id,
        exclusion,
      },
    });

    return successResponse(template, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create exclusion template error:', error);
    return errorResponse('Failed to create template', 500);
  }
}

