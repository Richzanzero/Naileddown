import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const classifieds = await prisma.classified.findMany({
      where: { userId: authUser.id },
      include: {
        quotes: {
          include: {
            user: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                profileImage: true,
                trade: {
                  select: { companyName: true, tradeName: true },
                },
              },
            },
          },
        },
        interests: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(classifieds);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get my classifieds error:', error);
    return errorResponse('Failed to get classifieds', 500);
  }
}

