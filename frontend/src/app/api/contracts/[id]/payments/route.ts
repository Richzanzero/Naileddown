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
    const { paymentType, totalCostInc, totalCostExc, totalTaxContent, payments } = await request.json();

    // Update job totals
    await prisma.job.update({
      where: { id: contractId },
      data: {
        paymentType,
        totalCostInc,
        totalCostExc,
        totalTaxContent,
      },
    });

    // Replace payments
    await prisma.payment.deleteMany({ where: { jobId: contractId } });

    if (payments && payments.length > 0) {
      await prisma.payment.createMany({
        data: payments.map((p: any) => ({
          jobId: contractId,
          paymentType: p.paymentType,
          description: p.description,
          costInc: p.costInc,
          costExc: p.costExc,
          taxContent: p.taxContent || 0,
          dateDue: p.dateDue ? new Date(p.dateDue) : null,
        })),
      });
    }

    const contract = await prisma.job.findUnique({
      where: { id: contractId },
      include: { payments: { orderBy: { dateDue: 'asc' } } },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update payments error:', error);
    return errorResponse('Failed to update payments', 500);
  }
}

