import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';
import { ContractStatus } from '@prisma/client';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; tid: string } }
) {
  try {
    await requireAuth(request);

    await prisma.terminationNotice.update({
      where: { id: parseInt(params.tid) },
      data: { status: 'cancelled' },
    });

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: { status: ContractStatus.CONTRACT_BOTH_SIGNED },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Cancel termination error:', error);
    return errorResponse('Failed to cancel termination', 500);
  }
}

