import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';
import { ContractStatus } from '@prisma/client';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { description } = await request.json();

    const notice = await prisma.terminationNotice.create({
      data: {
        jobId: parseInt(params.id),
        triggeredById: authUser.id,
        description,
      },
    });

    await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: { status: ContractStatus.CONTRACT_TERMINATION_NOTICE },
    });

    return successResponse(notice);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Send termination error:', error);
    return errorResponse('Failed to send termination notice', 500);
  }
}

