import { NextRequest } from 'next/server';
import prisma from '@/lib/prisma';
import { requireAuth, errorResponse, successResponse, AuthError } from '@/lib/auth';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    // Check if user is requesting their own data or is admin
    if (authUser.id !== userId && !authUser.roles.includes('ROLE_ADMIN')) {
      return errorResponse('Unauthorized', 403);
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        uuid: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        dob: true,
        roles: true,
        profileImage: true,
        isVerified: true,
        referralCode: true,
        notificationSettings: true,
        hasInsurance: true,
        insuranceRenewalDate: true,
        createdAt: true,
        trade: {
          include: {
            addresses: true,
            business: true,
          },
        },
        owner: {
          include: {
            addresses: true,
          },
        },
      },
    });

    if (!user) {
      return errorResponse('User not found', 404);
    }

    return successResponse(user);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Get user error:', error);
    return errorResponse('Failed to get user', 500);
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const authUser = await requireAuth(request);
    const userId = parseInt(params.id);

    if (authUser.id !== userId && !authUser.roles.includes('ROLE_ADMIN')) {
      return errorResponse('Unauthorized', 403);
    }

    const { firstName, lastName, phoneNo, dob, profileImage, notificationSettings } = await request.json();

    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        firstName,
        lastName,
        phoneNo,
        dob: dob ? new Date(dob) : undefined,
        profileImage,
        notificationSettings,
      },
      select: {
        id: true,
        uuid: true,
        email: true,
        firstName: true,
        lastName: true,
        phoneNo: true,
        dob: true,
        roles: true,
        profileImage: true,
        notificationSettings: true,
      },
    });

    return successResponse(user);
  } catch (error) {
    if (error instanceof AuthError) {
      return errorResponse(error.message, error.status);
    }
    console.error('Update user error:', error);
    return errorResponse('Failed to update user', 500);
  }
}

