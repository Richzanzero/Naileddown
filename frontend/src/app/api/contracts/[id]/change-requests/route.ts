import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);

    const changeRequests = await prisma.changeRequest.findMany({
      where: { jobId: parseInt(params.id) },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true },
        },
        rejectedBy: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(changeRequests);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get change requests error:', error);
    return errorResponse('Failed to get change requests', 500);
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { changeAction, descClientIni, descTrade, price, commDate, completionDate } = await request.json();

    const changeRequest = await prisma.changeRequest.create({
      data: {
        jobId: parseInt(params.id),
        addedById: authUser.id,
        changeAction,
        descClientIni,
        descTrade,
        price,
        commDate: commDate ? new Date(commDate) : null,
        completionDate: completionDate ? new Date(completionDate) : null,
      },
    });

    return successResponse(changeRequest, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create change request error:', error);
    return errorResponse('Failed to create change request', 500);
  }
}

