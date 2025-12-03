import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: authUser.id },
        skip,
        take: limit,
        include: {
          job: {
            select: { uuid: true, jobNickName: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.transaction.count({ where: { userId: authUser.id } }),
    ]);

    return successResponse({
      data: transactions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List transactions error:', error);
    return errorResponse('Failed to list transactions', 500);
  }
}

