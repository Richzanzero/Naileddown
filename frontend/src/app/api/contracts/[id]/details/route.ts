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
    const { worksDescription, workDescriptionArray, workExclusions } = await request.json();

    // Update job
    await prisma.job.update({
      where: { id: contractId },
      data: {
        worksDescription,
        workDescriptionArray,
      },
    });

    // Update work exclusions
    if (workExclusions) {
      await prisma.workExclusion.deleteMany({ where: { jobId: contractId } });
      
      if (workExclusions.length > 0) {
        await prisma.workExclusion.createMany({
          data: workExclusions.map((ex: any) => ({
            jobId: contractId,
            description: ex.description || ex,
          })),
        });
      }
    }

    const contract = await prisma.job.findUnique({
      where: { id: contractId },
      include: { workExclusions: true },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update contract details error:', error);
    return errorResponse('Failed to update contract details', 500);
  }
}

