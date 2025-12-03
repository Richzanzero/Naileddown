import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const interest = await prisma.classifiedInterest.create({
      data: {
        classifiedId: parseInt(params.id),
        userId: authUser.id,
      },
    });

    return successResponse(interest, 201);
  } catch (error: any) {
    if (error.code === 'P2002') {
      return errorResponse('Already registered interest', 400);
    }
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Register interest error:', error);
    return errorResponse('Failed to register interest', 500);
  }
}

