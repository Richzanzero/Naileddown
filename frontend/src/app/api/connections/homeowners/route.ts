import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');

    // Get user's connections
    const connections = await prisma.userConnection.findMany({
      where: {
        status: 'connected',
        OR: [
          { originatorId: authUser.id },
          { recipientId: authUser.id },
        ],
      },
    });

    const connectedUserIds = connections.map(c =>
      c.originatorId === authUser.id ? c.recipientId : c.originatorId
    );

    const where: any = {
      userId: { in: connectedUserIds },
    };

    if (search) {
      where.OR = [
        { contactName: { contains: search, mode: 'insensitive' } },
        { contactSurname: { contains: search, mode: 'insensitive' } },
        { contactEmail: { contains: search, mode: 'insensitive' } },
        { user: { email: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const owners = await prisma.owner.findMany({
      where,
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
        addresses: { where: { isPrimary: true }, take: 1 },
      },
      take: 20,
    });

    return successResponse(owners);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Search homeowners error:', error);
    return errorResponse('Failed to search homeowners', 500);
  }
}

