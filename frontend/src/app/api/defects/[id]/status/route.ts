import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';
import { DefectStatus } from '@prisma/client';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { status } = await request.json();

    if (!Object.values(DefectStatus).includes(status)) {
      return errorResponse('Invalid status', 400);
    }

    const defect = await prisma.defect.update({
      where: { id: parseInt(params.id) },
      data: { status },
      include: {
        job: true,
        addedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    });

    // Notify the defect creator
    if (defect.addedById !== authUser.id) {
      await prisma.notification.create({
        data: {
          type: `defect_${status.toLowerCase()}`,
          description: `Your defect report has been ${status.toLowerCase()}`,
          link: `/contracts/${defect.job.uuid}/defects/${defect.uuid}`,
          actionedById: authUser.id,
          actionedToId: defect.addedById,
          jobId: defect.jobId,
        },
      });
    }

    return successResponse(defect);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update defect status error:', error);
    return errorResponse('Failed to update defect status', 500);
  }
}

