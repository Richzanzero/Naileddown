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
    const { completionNote } = await request.json();

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: {
        status: ContractStatus.CONTRACT_TRADE_MARKED_COMPLETE,
        actualCompletionDate: new Date(),
        completionNote,
      },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Complete contract error:', error);
    return errorResponse('Failed to mark contract complete', 500);
  }
}

