import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { quoteId: string } }
) {
  try {
    const authUser = await requireAuth(request);

    const quote = await prisma.classifiedQuote.findUnique({
      where: { id: parseInt(params.quoteId) },
      include: { classified: true },
    });

    if (!quote || quote.classified.userId !== authUser.id) {
      return errorResponse('Unauthorized', 403);
    }

    const updated = await prisma.classifiedQuote.update({
      where: { id: parseInt(params.quoteId) },
      data: { status: 'rejected' },
    });

    return successResponse(updated);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Reject quote error:', error);
    return errorResponse('Failed to reject quote', 500);
  }
}

