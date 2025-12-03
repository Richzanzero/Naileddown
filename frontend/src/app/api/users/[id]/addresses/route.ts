import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    if (authUser.id !== userId && !authUser.roles.includes('ROLE_ADMIN')) {
      return errorResponse('Unauthorized', 403);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { trade: true, owner: true },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    const addresses = await prisma.address.findMany({
      where: {
        OR: [
          { tradeId: user.trade?.id },
          { ownerId: user.owner?.id },
        ],
      },
      orderBy: { isPrimary: 'desc' },
    });

    return successResponse(addresses);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get addresses error:', error);
    return errorResponse('Failed to get addresses', 500);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    if (authUser.id !== userId) {
      return errorResponse('Unauthorized', 403);
    }

    const {
      addressId,
      addressLine1,
      addressLine2,
      addressLine3,
      addressTown,
      addressState,
      addressCountry,
      addressPostcode,
      latitude,
      longitude,
      isPrimary,
      forTrade,
    } = await request.json();

    // Get trade or owner
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { trade: true, owner: true },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    const addressData = {
      addressLine1,
      addressLine2,
      addressLine3,
      addressTown,
      addressState,
      addressCountry,
      addressPostcode,
      latitude,
      longitude,
      isPrimary,
      tradeId: forTrade ? user.trade?.id : undefined,
      ownerId: !forTrade ? user.owner?.id : undefined,
    };

    let address;
    if (addressId) {
      address = await prisma.address.update({
        where: { id: addressId },
        data: addressData,
      });
    } else {
      address = await prisma.address.create({
        data: addressData,
      });
    }

    // If primary, unset other primary addresses
    if (isPrimary) {
      await prisma.address.updateMany({
        where: {
          id: { not: address.id },
          ...(forTrade ? { tradeId: user.trade?.id } : { ownerId: user.owner?.id }),
        },
        data: { isPrimary: false },
      });
    }

    return successResponse(address);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Add address error:', error);
    return errorResponse('Failed to add address', 500);
  }
}

