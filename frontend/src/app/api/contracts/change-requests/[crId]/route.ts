import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { crId: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { status, descTrade, descReject } = await request.json();

    const changeRequest = await prisma.changeRequest.update({
      where: { id: parseInt(params.crId) },
      data: {
        status,
        descTrade,
        descReject,
        rejectedById: status === 'reject' ? authUser.id : undefined,
        isCompleted: status === 'cr_completed',
      },
    });

    return successResponse(changeRequest);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update change request error:', error);
    return errorResponse('Failed to update change request', 500);
  }
}

