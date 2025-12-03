import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const transaction = await prisma.transaction.findFirst({
      where: {
        OR: [
          { id: parseInt(params.id) || 0 },
          { uuid: params.id },
        ],
      },
      include: {
        job: {
          select: { uuid: true, jobNickName: true },
        },
      },
    });

    if (!transaction) {
      return errorResponse('Transaction not found', 404);
    }

    // Check access
    if (transaction.userId !== authUser.id && !authUser.roles.includes('ROLE_ADMIN')) {
      return errorResponse('Unauthorized', 403);
    }

    return successResponse(transaction);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get transaction error:', error);
    return errorResponse('Failed to get transaction', 500);
  }
}

