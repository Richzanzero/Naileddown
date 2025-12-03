import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';
import { ContractStatus } from '@prisma/client';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: { status: ContractStatus.JOB_FOR_ACCEPTANCE },
    });

    // Create notification for customer
    if (contract.ownerId) {
      const owner = await prisma.owner.findUnique({
        where: { id: contract.ownerId },
        include: { user: true },
      });

      if (owner) {
        await prisma.notification.create({
          data: {
            type: 'contract_new',
            description: `You have a new contract "${contract.jobNickName}" to review`,
            link: `/contracts/${contract.uuid}`,
            actionedById: authUser.id,
            actionedToId: owner.userId,
            jobId: contract.id,
          },
        });
      }
    }

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Submit contract error:', error);
    return errorResponse('Failed to submit contract', 500);
  }
}

