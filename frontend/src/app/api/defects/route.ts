import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { jobId, jobUuid, note, images, noticedAt } = await request.json();

    let targetJobId = jobId;

    if (jobUuid && !jobId) {
      const job = await prisma.job.findUnique({ where: { uuid: jobUuid } });
      if (!job) {
        return errorResponse('Contract not found', 404);
      }
      targetJobId = job.id;
    }

    const defect = await prisma.defect.create({
      data: {
        jobId: targetJobId,
        addedById: authUser.id,
        note,
        images,
        noticedAt: noticedAt ? new Date(noticedAt) : new Date(),
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
      },
    });

    // Notify the other party
    const job = await prisma.job.findUnique({
      where: { id: targetJobId },
      include: { owner: true, trade: true },
    });

    if (job) {
      const user = await prisma.user.findUnique({
        where: { id: authUser.id },
        include: { owner: true, trade: true },
      });

      const isOwner = job.ownerId === user?.owner?.id;
      const notifyUserId = isOwner ? job.trade?.userId : job.owner?.userId;

      if (notifyUserId) {
        await prisma.notification.create({
          data: {
            type: 'new_defect',
            description: `A new defect has been reported on "${job.jobNickName}"`,
            link: `/contracts/${job.uuid}/defects`,
            actionedById: authUser.id,
            actionedToId: notifyUserId,
            jobId: job.id,
          },
        });
      }
    }

    return successResponse(defect, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create defect error:', error);
    return errorResponse('Failed to create defect', 500);
  }
}

