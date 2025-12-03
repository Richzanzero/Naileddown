import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    if (authUser.id !== userId) {
      return errorResponse('Unauthorized', 403);
    }

    const {
      companyName,
      companyUTR,
      vatNumber,
      tradeName,
      cisRegNo,
      advertisingDescription,
      otherSkills,
    } = await request.json();

    const trade = await prisma.trade.upsert({
      where: { userId },
      update: {
        companyName,
        companyUTR,
        vatNumber,
        tradeName,
        cisRegNo,
        advertisingDescription,
        otherSkills,
      },
      create: {
        userId,
        companyName,
        companyUTR,
        vatNumber,
        tradeName,
        cisRegNo,
        advertisingDescription,
        otherSkills,
      },
    });

    return successResponse(trade);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update trade error:', error);
    return errorResponse('Failed to update trade profile', 500);
  }
}

