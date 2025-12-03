import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

// List transactions for current user
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where: { userId: req.user!.id },
        skip,
        take: parseInt(limit as string),
        include: {
          job: {
            select: { uuid: true, jobNickName: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.transaction.count({ where: { userId: req.user!.id } }),
    ]);

    res.json({
      data: transactions,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List transactions error:', error);
    res.status(500).json({ error: { message: 'Failed to list transactions' } });
  }
});

// Get transaction by ID
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const transaction = await prisma.transaction.findFirst({
      where: {
        OR: [
          { id: parseInt(id) || 0 },
          { uuid: id },
        ],
      },
      include: {
        job: {
          select: { uuid: true, jobNickName: true },
        },
      },
    });

    if (!transaction) {
      return res.status(404).json({ error: { message: 'Transaction not found' } });
    }

    // Check access
    if (transaction.userId !== req.user!.id && !req.user!.roles.includes('ROLE_ADMIN')) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    res.json(transaction);
  } catch (error) {
    console.error('Get transaction error:', error);
    res.status(500).json({ error: { message: 'Failed to get transaction' } });
  }
});

// Get user's subscriptions
router.get('/subscriptions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const subscriptions = await prisma.subscription.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json(subscriptions);
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: { message: 'Failed to get subscriptions' } });
  }
});

// Get referrals
router.get('/referrals', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const [referralsGiven, referralsReceived] = await Promise.all([
      prisma.referral.findMany({
        where: { referrerId: req.user!.id },
        include: {
          user: {
            select: { firstName: true, lastName: true, email: true, createdAt: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.referral.findFirst({
        where: { userId: req.user!.id },
        include: {
          referrer: {
            select: { firstName: true, lastName: true },
          },
        },
      }),
    ]);

    res.json({
      given: referralsGiven,
      received: referralsReceived,
    });
  } catch (error) {
    console.error('Get referrals error:', error);
    res.status(500).json({ error: { message: 'Failed to get referrals' } });
  }
});

// Admin: List all transactions
router.get('/admin/all', authenticate, requireRole('ROLE_ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '50', userId, action } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (userId) where.userId = parseInt(userId as string);
    if (action) where.action = action;

    const [transactions, total] = await Promise.all([
      prisma.transaction.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        include: {
          user: {
            select: { firstName: true, lastName: true, email: true },
          },
          job: {
            select: { uuid: true, jobNickName: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.transaction.count({ where }),
    ]);

    res.json({
      data: transactions,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Admin list transactions error:', error);
    res.status(500).json({ error: { message: 'Failed to list transactions' } });
  }
});

export default router;

