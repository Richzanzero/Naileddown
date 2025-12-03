import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const user = await prisma.user.findUnique({
      where: { id: authUser.id },
      select: {
        id: true,
        uuid: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        dob: true,
        roles: true,
        profileImage: true,
        isVerified: true,
        referralCode: true,
        notificationSettings: true,
        hasInsurance: true,
        insuranceRenewalDate: true,
        totalToken: true,
        stripeEntitlements: true,
        createdAt: true,
        trade: {
          include: {
            addresses: true,
            business: true,
          },
        },
        owner: {
          include: {
            addresses: true,
          },
        },
      },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    return successResponse(user);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get user error:', error);
    return errorResponse('Failed to get user', 500);
  }
}

