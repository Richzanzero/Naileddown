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
      data: { status: 'accepted' },
    });

    // Update classified status
    await prisma.classified.update({
      where: { id: quote.classifiedId },
      data: { status: 'closed' },
    });

    // Notify the trade
    await prisma.notification.create({
      data: {
        type: 'quote_accepted',
        description: `Your quote was accepted for "${quote.classified.title}"`,
        link: `/classifieds/${quote.classified.uuid}`,
        actionedById: authUser.id,
        actionedToId: quote.userId,
      },
    });

    return successResponse(updated);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Accept quote error:', error);
    return errorResponse('Failed to accept quote', 500);
  }
}

