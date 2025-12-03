import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';
import { ContractStatus } from '@prisma/client';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: {
        status: ContractStatus.JOB_COMPLETE,
      },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Confirm complete error:', error);
    return errorResponse('Failed to confirm completion', 500);
  }
}

