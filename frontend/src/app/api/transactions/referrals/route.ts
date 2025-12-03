import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const [referralsGiven, referralsReceived] = await Promise.all([
      prisma.referral.findMany({
        where: { referrerId: authUser.id },
        include: {
          user: {
            select: { firstName: true, lastName: true, email: true, createdAt: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.referral.findFirst({
        where: { userId: authUser.id },
        include: {
          referrer: {
            select: { firstName: true, lastName: true },
          },
        },
      }),
    ]);

    return successResponse({
      given: referralsGiven,
      received: referralsReceived,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get referrals error:', error);
    return errorResponse('Failed to get referrals', 500);
  }
}

