import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const interests = await prisma.classifiedInterest.findMany({
      where: { userId: authUser.id },
      include: {
        classified: {
          include: {
            user: {
              select: { firstName: true, lastName: true, profileImage: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(interests);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get interested classifieds error:', error);
    return errorResponse('Failed to get interested classifieds', 500);
  }
}

