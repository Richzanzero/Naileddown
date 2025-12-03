import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { generateTokens, errorResponse, successResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return errorResponse('Email and password required', 400);
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        trade: true,
        owner: true,
      },
    });

    if (!user || user.isDeleted) {
      return errorResponse('Invalid credentials', 401);
    }

    if (!user.isActive) {
      return errorResponse('Account is inactive', 401);
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return errorResponse('Invalid credentials', 401);
    }

    // Check if 2FA is enabled
    if (user.googleAuthenticatorSecret) {
      return successResponse({
        requires2FA: true,
        tempToken: jwt.sign(
          { userId: user.id, pending2FA: true },
          process.env.JWT_SECRET!,
          { expiresIn: '5m' }
        ),
      });
    }

    const tokens = generateTokens({ id: user.id, uuid: user.uuid, email: user.email });

    return successResponse({
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
        profileImage: user.profileImage,
        trade: user.trade,
        owner: user.owner,
      },
      ...tokens,
    });
  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('Login failed', 500);
  }
}

