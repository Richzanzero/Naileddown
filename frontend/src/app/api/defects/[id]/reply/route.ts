import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { note, images } = await request.json();

    const parentDefect = await prisma.defect.findUnique({
      where: { id: parseInt(params.id) },
      include: { job: true },
    });

    if (!parentDefect) {
      return errorResponse('Defect not found', 404);
    }

    const reply = await prisma.defect.create({
      data: {
        jobId: parentDefect.jobId,
        addedById: authUser.id,
        note,
        images,
        repOfId: parentDefect.id,
      },
      include: {
        addedBy: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
      },
    });

    // Notify the defect creator
    if (parentDefect.addedById !== authUser.id) {
      await prisma.notification.create({
        data: {
          type: 'defect_reply',
          description: 'New reply on your defect report',
          link: `/contracts/${parentDefect.job.uuid}/defects/${parentDefect.uuid}`,
          actionedById: authUser.id,
          actionedToId: parentDefect.addedById,
          jobId: parentDefect.jobId,
        },
      });
    }

    return successResponse(reply, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Reply to defect error:', error);
    return errorResponse('Failed to reply to defect', 500);
  }
}

