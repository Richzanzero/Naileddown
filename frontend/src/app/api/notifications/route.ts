import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const unreadOnly = searchParams.get('unreadOnly');
    const skip = (page - 1) * limit;

    const where: any = { actionedToId: authUser.id };
    if (unreadOnly === 'true') {
      where.markAsRead = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: limit,
        include: {
          actionedBy: {
            select: { firstName: true, lastName: true, profileImage: true },
          },
          job: {
            select: { uuid: true, jobNickName: true },
          },
        },
        orderBy: { sentAt: 'desc' },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: { actionedToId: authUser.id, markAsRead: false },
      }),
    ]);

    return successResponse({
      data: notifications,
      meta: {
        total,
        unreadCount,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List notifications error:', error);
    return errorResponse('Failed to list notifications', 500);
  }
}

