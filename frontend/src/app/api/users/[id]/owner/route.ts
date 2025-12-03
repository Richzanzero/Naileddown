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
      contactTitle,
      contactName,
      contactSurname,
      contactEmail,
      companyName,
      businessName,
    } = await request.json();

    const owner = await prisma.owner.upsert({
      where: { userId },
      update: {
        contactTitle,
        contactName,
        contactSurname,
        contactEmail,
        companyName,
        businessName,
      },
      create: {
        userId,
        contactTitle,
        contactName,
        contactSurname,
        contactEmail,
        companyName,
        businessName,
      },
    });

    return successResponse(owner);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update owner error:', error);
    return errorResponse('Failed to update owner profile', 500);
  }
}

