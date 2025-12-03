import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const connections = await prisma.userConnection.findMany({
      where: {
        OR: [
          { originatorId: authUser.id },
          { recipientId: authUser.id },
        ],
      },
      include: {
        originator: {
          select: {
            id: true,
            uuid: true,
            firstName: true,
            lastName: true,
            email: true,
            profileImage: true,
            trade: { select: { companyName: true, tradeName: true } },
            owner: true,
          },
        },
        recipient: {
          select: {
            id: true,
            uuid: true,
            firstName: true,
            lastName: true,
            email: true,
            profileImage: true,
            trade: { select: { companyName: true, tradeName: true } },
            owner: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Transform to show the "other" user
    const transformed = connections.map(conn => {
      const isOriginator = conn.originatorId === authUser.id;
      return {
        id: conn.id,
        status: conn.status,
        createdAt: conn.createdAt,
        user: isOriginator ? conn.recipient : conn.originator,
        isSentByMe: isOriginator,
      };
    });

    return successResponse(transformed);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List connections error:', error);
    return errorResponse('Failed to list connections', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { recipientId, recipientEmail } = await request.json();

    let targetUserId = recipientId;

    // If email provided, find or invite user
    if (recipientEmail && !recipientId) {
      const existingUser = await prisma.user.findUnique({
        where: { email: recipientEmail },
      });

      if (existingUser) {
        targetUserId = existingUser.id;
      } else {
        // Create invite instead
        const invite = await prisma.invite.create({
          data: {
            email: recipientEmail,
            inviterId: authUser.id,
            code: uuidv4().slice(0, 12).toUpperCase(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          },
        });

        return successResponse({ invite, message: 'Invitation sent' }, 201);
      }
    }

    if (!targetUserId) {
      return errorResponse('Recipient required', 400);
    }

    // Check for existing connection
    const existing = await prisma.userConnection.findFirst({
      where: {
        OR: [
          { originatorId: authUser.id, recipientId: targetUserId },
          { originatorId: targetUserId, recipientId: authUser.id },
        ],
      },
    });

    if (existing) {
      return errorResponse('Connection already exists', 400);
    }

    const connection = await prisma.userConnection.create({
      data: {
        originatorId: authUser.id,
        recipientId: targetUserId,
        status: 'pending',
      },
      include: {
        recipient: { select: { firstName: true, lastName: true, email: true } },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        type: 'connection_request',
        description: 'You have a new connection request',
        link: '/connections',
        actionedById: authUser.id,
        actionedToId: targetUserId,
      },
    });

    return successResponse(connection, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create connection error:', error);
    return errorResponse('Failed to create connection', 500);
  }
}

