import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);

    const invites = await prisma.invite.findMany({
      where: { inviterId: authUser.id },
      orderBy: { createdAt: 'desc' },
    });

    return successResponse(invites);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('List invites error:', error);
    return errorResponse('Failed to list invites', 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const authUser = await requireAuth(request);
    const { email, jobId } = await request.json();

    const invite = await prisma.invite.create({
      data: {
        email,
        inviterId: authUser.id,
        jobId: jobId ? parseInt(jobId) : null,
        code: uuidv4().slice(0, 12).toUpperCase(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    });

    return successResponse(invite, 201);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Create invite error:', error);
    return errorResponse('Failed to create invite', 500);
  }
}

