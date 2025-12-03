import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAuth(request);
    const { ownerId, ownerData } = await request.json();

    let owner;

    if (ownerId) {
      owner = await prisma.owner.findUnique({ where: { id: ownerId } });
    } else if (ownerData) {
      const existingUser = await prisma.user.findUnique({ where: { email: ownerData.email } });
      
      if (existingUser) {
        owner = await prisma.owner.findUnique({ where: { userId: existingUser.id } });
        if (!owner) {
          owner = await prisma.owner.create({
            data: {
              userId: existingUser.id,
              contactName: ownerData.firstName,
              contactSurname: ownerData.lastName,
              contactEmail: ownerData.email,
            },
          });
        }
      }
    }

    const contract = await prisma.job.update({
      where: { id: parseInt(params.id) },
      data: { ownerId: owner?.id },
      include: {
        owner: {
          include: {
            user: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });

    return successResponse(contract);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Set contract owner error:', error);
    return errorResponse('Failed to set contract owner', 500);
  }
}

