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
      data: { isArchived: true, status: ContractStatus.JOB_ARCHIVED },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Archive contract error:', error);
    return errorResponse('Failed to archive contract', 500);
  }
}

