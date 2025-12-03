import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const contractId = parseInt(params.id);
    const { accessSchedules } = await request.json();

    // Replace access schedules
    await prisma.accessSchedule.deleteMany({ where: { jobId: contractId } });

    if (accessSchedules && accessSchedules.length > 0) {
      await prisma.accessSchedule.createMany({
        data: accessSchedules.map((a: any) => ({
          jobId: contractId,
          fromTime: a.fromTime,
          toTime: a.toTime,
          days: a.days,
          isIncluded: a.isIncluded ?? true,
          specificDate: a.specificDate ? new Date(a.specificDate) : null,
        })),
      });
    }

    const contract = await prisma.job.findUnique({
      where: { id: contractId },
      include: { accessSchedules: true },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update access error:', error);
    return errorResponse('Failed to update site access', 500);
  }
}

