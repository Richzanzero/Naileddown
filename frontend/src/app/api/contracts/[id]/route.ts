import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { id } = params;

    const contract = await prisma.job.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { uuid: id },
        ],
      },
      include: {
        owner: {
          include: {
            user: {
              select: { id: true, uuid: true, firstName: true, lastName: true, email: true, phoneNo: true, profileImage: true },
            },
            addresses: true,
          },
        },
        trade: {
          include: {
            user: {
              select: { id: true, uuid: true, firstName: true, lastName: true, email: true, phoneNo: true, profileImage: true },
            },
            addresses: true,
            business: true,
          },
        },
        ownerAddress: true,
        tradeAddress: true,
        siteAddress: true,
        payments: { orderBy: { dateDue: 'asc' } },
        warranties: true,
        workExclusions: true,
        accessSchedules: true,
        defects: { orderBy: { createdAt: 'desc' } },
        changeRequests: { orderBy: { createdAt: 'desc' } },
        terminationNotices: { orderBy: { createdAt: 'desc' } },
        tradeSignature: true,
        ownerSignature: true,
        builderSteps: true,
        priceBreakdowns: {
          include: { pricesForWork: true },
        },
        jobMedia: true,
        conversation: true,
      },
    });

    if (!contract) {
      return errorResponse('Contract not found', 404);
    }

    // Check access
    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      include: { trade: true, owner: true },
    });

    const hasAccess =
      contract.tradeId === user?.trade?.id ||
      contract.ownerId === user?.owner?.id ||
      authUser.roles.includes('ROLE_ADMIN');

    if (!hasAccess) {
      return errorResponse('Unauthorized', 403);
    }

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get contract error:', error);
    return errorResponse('Failed to get contract', 500);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    
    await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: { isDeleted: true },
    });

    return successResponse({ message: 'Contract deleted successfully' });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Delete contract error:', error);
    return errorResponse('Failed to delete contract', 500);
  }
}

