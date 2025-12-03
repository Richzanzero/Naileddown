import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const { quote } = await request.json();
    const classifiedId = parseInt(params.id);

    // Check if already quoted
    const existing = await prisma.classifiedQuote.findFirst({
      where: { classifiedId, userId: authUser.id },
    });

    if (existing) {
      return errorResponse('Already submitted a quote', 400);
    }

    const classifiedQuote = await prisma.classifiedQuote.create({
      data: {
        classifiedId,
        userId: authUser.id,
        quote,
      },
    });

    // Notify the classified owner
    const classified = await prisma.classified.findUnique({
      where: { id: classifiedId },
    });

    if (classified) {
      await prisma.notification.create({
        data: {
          type: 'quote_received',
          description: `You received a new quote on "${classified.title}"`,
          link: `/classifieds/${classified.uuid}`,
          actionedById: authUser.id,
          actionedToId: classified.userId,
        },
      });
    }

    return successResponse(classifiedQuote, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Submit quote error:', error);
    return errorResponse('Failed to submit quote', 500);
  }
}

