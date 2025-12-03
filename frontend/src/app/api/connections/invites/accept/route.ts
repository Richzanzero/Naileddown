import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { errorResponse, successResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { code, userId } = await request.json();

    const invite = await prisma.invite.findUnique({
      where: { code },
    });

    if (!invite) {
      return errorResponse('Invite not found', 404);
    }

    if (invite.expiresAt < new Date()) {
      return errorResponse('Invite expired', 400);
    }

    if (invite.acceptedAt) {
      return errorResponse('Invite already accepted', 400);
    }

    // Update invite
    await prisma.invite.update({
      where: { id: invite.id },
      data: { acceptedAt: new Date() },
    });

    // Create connection if userId provided
    if (userId) {
      await prisma.userConnection.create({
        data: {
          originatorId: invite.inviterId,
          recipientId: userId,
          status: 'connected',
        },
      });
    }

    return successResponse({ message: 'Invite accepted' });
  } catch (error) {
    console.error('Accept invite error:', error);
    return errorResponse('Failed to accept invite', 500);
  }
}

