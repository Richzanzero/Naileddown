import { NextRequest } from 'next/server';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import prisma from '@/lib/prisma';
import { generateTokens, errorResponse, successResponse } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, phoneNo, role = 'ROLE_CLIENT' } = await request.json();

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return errorResponse('Email, password, first name, and last name are required', 400);
    }

    // Check if email exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return errorResponse('Email already registered', 400);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate referral code
    const referralCode = uuidv4().slice(0, 8).toUpperCase();

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        phoneNo,
        roles: [role],
        referralCode,
      },
    });

    // Create associated profile based on role
    if (role === 'ROLE_TRADE') {
      await prisma.trade.create({
        data: { userId: user.id },
      });
    } else {
      await prisma.owner.create({
        data: {
          userId: user.id,
          contactName: firstName,
          contactSurname: lastName,
        },
      });
    }

    // Generate tokens
    const tokens = generateTokens({ id: user.id, uuid: user.uuid, email: user.email });

    return successResponse({
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
      },
      ...tokens,
    }, 201);
  } catch (error) {
    console.error('Registration error:', error);
    return errorResponse('Registration failed', 500);
  }
}

