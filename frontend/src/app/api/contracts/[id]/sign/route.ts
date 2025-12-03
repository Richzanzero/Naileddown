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
    const { signature, printedName, title } = await request.json();

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(params.id) },
      include: { trade: true, owner: true },
    });

    if (!contract) {
      return errorResponse('Contract not found', 404);
    }

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: { trade: true, owner: true },
    });

    const isOwner = contract.ownerId === user?.owner?.id;
    const isTrade = contract.tradeId === user?.trade?.id;

    // Create signature
    const sig = await prisma.signature.create({
      data: {
        userId: authUser.id,
        jobId: contract.id,
        signature,
        printedName,
        title,
      },
    });

    let newStatus = contract.status;

    if (isOwner) {
      // Customer signing
      await prisma.job.update({
        where: { id: contract.id },
        data: {
          ownerSignatureId: sig.id,
          ownerSignedOn: new Date(),
          status: ContractStatus.CONTRACT_CLIENT_SIGNED,
        },
      });
      newStatus = ContractStatus.CONTRACT_CLIENT_SIGNED;
    } else if (isTrade) {
      // Trade signing - check if customer already signed
      if (contract.ownerSignatureId) {
        await prisma.job.update({
          where: { id: contract.id },
          data: {
            tradeSignatureId: sig.id,
            tradeSignedOn: new Date(),
            contractSignedOn: new Date(),
            status: ContractStatus.CONTRACT_BOTH_SIGNED,
          },
        });
        newStatus = ContractStatus.CONTRACT_BOTH_SIGNED;
      } else {
        await prisma.job.update({
          where: { id: contract.id },
          data: {
            tradeSignatureId: sig.id,
            tradeSignedOn: new Date(),
            status: ContractStatus.CONTRACT_TRADE_SIGNED,
          },
        });
        newStatus = ContractStatus.CONTRACT_TRADE_SIGNED;
      }
    }

    return successResponse({ signature: sig, newStatus });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Sign contract error:', error);
    return errorResponse('Failed to sign contract', 500);
  }
}

