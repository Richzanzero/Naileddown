import { NextRequest } from 'next/server';
import jwt from 'jsonwebtoken';
import prisma from '@/lib/prisma';
import { generateTokens, errorResponse, successResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { refreshToken } = await request.json();

    if (!refreshToken) {
      return errorResponse('Refresh token required', 400);
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as {
      userId: number;
      uuid: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !user.isActive || user.isDeleted) {
      return errorResponse('Invalid refresh token', 401);
    }

    const tokens = generateTokens({ id: user.id, uuid: user.uuid, email: user.email });

    return successResponse(tokens);
  } catch (error) {
    return errorResponse('Invalid refresh token', 401);
  }
}

