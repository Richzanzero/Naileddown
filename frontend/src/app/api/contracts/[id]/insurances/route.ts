import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const { tradeInsurancesArray, clientInsurancesArray } = await request.json();

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: {
        tradeInsurancesArray,
        clientInsurancesArray,
      },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update insurances error:', error);
    return errorResponse('Failed to update insurances', 500);
  }
}

