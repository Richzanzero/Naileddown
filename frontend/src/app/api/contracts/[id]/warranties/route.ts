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
    const { warranties } = await request.json();

    // Replace warranties
    await prisma.jobWarranty.deleteMany({ where: { jobId: contractId } });

    if (warranties && warranties.length > 0) {
      await prisma.jobWarranty.createMany({
        data: warranties.map((w: any) => ({
          jobId: contractId,
          description: w.description,
          conditions: w.conditions,
          fileName: w.fileName,
        })),
      });
    }

    const contract = await prisma.job.findUnique({
      where: { id: contractId },
      include: { warranties: true },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update warranties error:', error);
    return errorResponse('Failed to update warranties', 500);
  }
}

