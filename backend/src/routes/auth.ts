import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Generate tokens
const generateTokens = (user: { id: number; uuid: string; email: string }) => {
  const accessToken = jwt.sign(
    { userId: user.id, uuid: user.uuid, email: user.email },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const refreshToken = jwt.sign(
    { userId: user.id, uuid: user.uuid },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );

  return { accessToken, refreshToken };
};

// Register
router.post('/register', async (req: Request, res: Response) => {
  try {
    const { email, password, firstName, lastName, phoneNo, role = 'ROLE_CLIENT' } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({
        error: { message: 'Email, password, first name, and last name are required' }
      });
    }

    // Check if email exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: { message: 'Email already registered' } });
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

    res.status(201).json({
      user: {
        id: user.id,
        uuid: user.uuid,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        roles: user.roles,
      },
      ...tokens,
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: { message: 'Registration failed' } });
  }
});

// Login
router.post('/login', async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: { message: 'Email and password required' } });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: {
        trade: true,
        owner: true,
      },
    });

    if (!user || user.isDeleted) {
      return res.status(401).json({ error: { message: 'Invalid credentials' } });
    }

    if (!user.isActive) {
      return res.status(401).json({ error: { message: 'Account is inactive' } });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: { message: 'Invalid credentials' } });
    }

    // Check if 2FA is enabled
    if (user.googleAuthenticatorSecret) {
      return res.status(200).json({
        requires2FA: true,
        tempToken: jwt.sign(
          { userId: user.id, pending2FA: true },
          process.env.JWT_SECRET!,
          { expiresIn: '5m' }
        ),
      });
    }

    const tokens = generateTokens({ id: user.id, uuid: user.uuid, email: user.email });

    res.json({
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
    res.status(500).json({ error: { message: 'Login failed' } });
  }
});

// Refresh token
router.post('/refresh', async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({ error: { message: 'Refresh token required' } });
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as {
      userId: number;
      uuid: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
    });

    if (!user || !user.isActive || user.isDeleted) {
      return res.status(401).json({ error: { message: 'Invalid refresh token' } });
    }

    const tokens = generateTokens({ id: user.id, uuid: user.uuid, email: user.email });

    res.json(tokens);
  } catch (error) {
    res.status(401).json({ error: { message: 'Invalid refresh token' } });
  }
});

// Get current user
router.get('/me', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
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
        totalToken: true,
        stripeEntitlements: true,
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
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: { message: 'Failed to get user' } });
  }
});

// Heartbeat - check if token is valid
router.get('/heartbeat', authenticate, (req: AuthRequest, res: Response) => {
  res.json({ authenticated: true, user: req.user });
});

// Logout (client-side token removal, but can be used for logging)
router.post('/logout', authenticate, (req: AuthRequest, res: Response) => {
  res.json({ message: 'Logged out successfully' });
});

export default router;

