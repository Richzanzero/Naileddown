import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { jobUuid: string } }
) {
  try {
    await requireAuth(request);

    const job = await prisma.job.findUnique({
      where: { uuid: params.jobUuid },
    });

    if (!job) {
      return errorResponse('Contract not found', 404);
    }

    const defects = await prisma.defect.findMany({
      where: {
        jobId: job.id,
        repOfId: null, // Only top-level defects
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
        replies: {
          include: {
            addedBy: {
              select: { firstName: true, lastName: true, email: true, profileImage: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(defects);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List defects error:', error);
    return errorResponse('Failed to list defects', 500);
  }
}

