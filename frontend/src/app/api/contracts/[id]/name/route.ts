import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const { jobNickName } = await request.json();

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: { jobNickName },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update contract name error:', error);
    return errorResponse('Failed to update contract name', 500);
  }
}

