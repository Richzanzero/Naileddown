import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const {
      startDate,
      completionDate,
      durationInterval,
      durationPeriod,
      datesAreProvisional,
      datesAreEstimates,
      extensionDays,
    } = await request.json();

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: {
        startDate: startDate ? new Date(startDate) : null,
        completionDate: completionDate ? new Date(completionDate) : null,
        durationInterval,
        durationPeriod,
        datesAreProvisional,
        datesAreEstimates,
        extensionDays,
      },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update period error:', error);
    return errorResponse('Failed to update contract period', 500);
  }
}

