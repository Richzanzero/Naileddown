import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const { code, status } = await request.json();

    const step = await prisma.jobBuilderStep.upsert({
      where: {
        jobId_code: {
          jobId: parseInt(params.id),
          code,
        },
      },
      update: { status },
      create: {
        jobId: parseInt(params.id),
        code,
        status,
      },
    });

    return successResponse(step);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update step error:', error);
    return errorResponse('Failed to update builder step', 500);
  }
}

