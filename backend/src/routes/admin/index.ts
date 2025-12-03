import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

// All admin routes require authentication and ROLE_ADMIN
router.use(authenticate);
router.use(requireRole('ROLE_ADMIN'));

// ============================================
// USER MANAGEMENT
// ============================================

// List all users with advanced filtering
router.get('/users', async (req: AuthRequest, res: Response) => {
  try {
    const { 
      page = '1', 
      limit = '20', 
      search,
      role,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      isDeleted: false,
    };

    if (search) {
      where.OR = [
        { email: { contains: search as string, mode: 'insensitive' } },
        { firstName: { contains: search as string, mode: 'insensitive' } },
        { lastName: { contains: search as string, mode: 'insensitive' } },
        { phoneNo: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    if (role) {
      where.roles = { array_contains: [role] };
    }

    if (status === 'active') {
      where.isActive = true;
    } else if (status === 'inactive') {
      where.isActive = false;
    } else if (status === 'unverified') {
      where.isVerified = false;
    }

    const orderBy: any = {};
    orderBy[sortBy as string] = sortOrder;

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        select: {
          id: true,
          uuid: true,
          email: true,
          firstName: true,
          lastName: true,
          phoneNo: true,
          roles: true,
          profileImage: true,
          isActive: true,
          isVerified: true,
          totalToken: true,
          createdAt: true,
          updatedAt: true,
          trade: {
            select: {
              id: true,
              companyName: true,
              tradeName: true,
            },
          },
          owner: {
            select: {
              id: true,
              companyName: true,
              businessName: true,
            },
          },
          _count: {
            select: {
              jobsCreated: true,
              classifieds: true,
              transactions: true,
            },
          },
        },
        orderBy,
      }),
      prisma.user.count({ where }),
    ]);

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'VIEW_USERS_LIST',
        entityType: 'user',
        details: { filters: { search, role, status }, page, limit },
      },
    });

    res.json({
      success: true,
      data: users,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Admin list users error:', error);
    res.status(500).json({ success: false, error: 'Failed to list users' });
  }
});

// Get single user details
router.get('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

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
        isActive: true,
        isVerified: true,
        isDeleted: true,
        googleId: true,
        facebookId: true,
        stripeCustomerId: true,
        stripeEntitlements: true,
        referralCode: true,
        notificationSettings: true,
        hasInsurance: true,
        insuranceRenewalDate: true,
        kingsbridgeConsentGiven: true,
        totalToken: true,
        createdAt: true,
        updatedAt: true,
        trade: {
          include: {
            addresses: true,
            business: true,
            documents: true,
          },
        },
        owner: {
          include: {
            addresses: true,
            documents: true,
          },
        },
        subscriptions: true,
        _count: {
          select: {
            jobsCreated: true,
            classifieds: true,
            transactions: true,
            notifications: true,
            connectionsOriginated: true,
            connectionsReceived: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Admin get user error:', error);
    res.status(500).json({ success: false, error: 'Failed to get user' });
  }
});

// Update user (admin can update any field)
router.put('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);
    const {
      firstName,
      lastName,
      phoneNo,
      dob,
      roles,
      isActive,
      isVerified,
      totalToken,
      notificationSettings,
    } = req.body;

    const updateData: any = {};
    if (firstName !== undefined) updateData.firstName = firstName;
    if (lastName !== undefined) updateData.lastName = lastName;
    if (phoneNo !== undefined) updateData.phoneNo = phoneNo;
    if (dob !== undefined) updateData.dob = dob ? new Date(dob) : null;
    if (roles !== undefined) updateData.roles = roles;
    if (isActive !== undefined) updateData.isActive = isActive;
    if (isVerified !== undefined) updateData.isVerified = isVerified;
    if (totalToken !== undefined) updateData.totalToken = totalToken;
    if (notificationSettings !== undefined) updateData.notificationSettings = notificationSettings;

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        uuid: true,
        email: true,
        firstName: true,
        lastName: true,
        roles: true,
        isActive: true,
        isVerified: true,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_USER',
        entityType: 'user',
        entityId: userId,
        details: { updatedFields: Object.keys(updateData) },
      },
    });

    res.json({ success: true, data: user });
  } catch (error) {
    console.error('Admin update user error:', error);
    res.status(500).json({ success: false, error: 'Failed to update user' });
  }
});

// Reset user password
router.post('/users/:id/reset-password', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'RESET_USER_PASSWORD',
        entityType: 'user',
        entityId: userId,
      },
    });

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    console.error('Admin reset password error:', error);
    res.status(500).json({ success: false, error: 'Failed to reset password' });
  }
});

// Toggle user status (activate/deactivate)
router.post('/users/:id/toggle-status', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive: !user.isActive },
      select: { id: true, isActive: true },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: updatedUser.isActive ? 'ACTIVATE_USER' : 'DEACTIVATE_USER',
        entityType: 'user',
        entityId: userId,
      },
    });

    res.json({ success: true, data: updatedUser });
  } catch (error) {
    console.error('Admin toggle user status error:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle user status' });
  }
});

// Soft delete user
router.delete('/users/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Don't allow deleting yourself
    if (req.user!.id === userId) {
      return res.status(400).json({ success: false, error: 'Cannot delete your own account' });
    }

    await prisma.user.update({
      where: { id: userId },
      data: { isDeleted: true, isActive: false },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_USER',
        entityType: 'user',
        entityId: userId,
      },
    });

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Admin delete user error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete user' });
  }
});

// Verify user email manually
router.post('/users/:id/verify', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    await prisma.user.update({
      where: { id: userId },
      data: { isVerified: true },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'VERIFY_USER',
        entityType: 'user',
        entityId: userId,
      },
    });

    res.json({ success: true, message: 'User verified successfully' });
  } catch (error) {
    console.error('Admin verify user error:', error);
    res.status(500).json({ success: false, error: 'Failed to verify user' });
  }
});

// ============================================
// DASHBOARD STATS
// ============================================

router.get('/stats', async (req: AuthRequest, res: Response) => {
  try {
    const [
      totalUsers,
      activeUsers,
      newUsersToday,
      newUsersThisMonth,
      totalContracts,
      activeContracts,
      totalClassifieds,
      totalTransactions,
    ] = await Promise.all([
      prisma.user.count({ where: { isDeleted: false } }),
      prisma.user.count({ where: { isActive: true, isDeleted: false } }),
      prisma.user.count({
        where: {
          createdAt: { gte: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      prisma.user.count({
        where: {
          createdAt: { gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1) },
        },
      }),
      prisma.job.count(),
      prisma.job.count({
        where: {
          status: {
            in: ['JOB_ACCEPTED', 'CONTRACT_CLIENT_SIGNED', 'CONTRACT_TRADE_SIGNED', 'CONTRACT_BOTH_SIGNED'],
          },
        },
      }),
      prisma.classified.count(),
      prisma.transaction.count(),
    ]);

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          newToday: newUsersToday,
          newThisMonth: newUsersThisMonth,
        },
        contracts: {
          total: totalContracts,
          active: activeContracts,
        },
        classifieds: {
          total: totalClassifieds,
        },
        transactions: {
          total: totalTransactions,
        },
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, error: 'Failed to get stats' });
  }
});

// ============================================
// ACTIVITY LOGS
// ============================================

router.get('/activity-logs', async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '50', userId, action, entityType } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (userId) where.userId = parseInt(userId as string);
    if (action) where.action = { contains: action as string };
    if (entityType) where.entityType = entityType;

    const [logs, total] = await Promise.all([
      prisma.adminActivityLog.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy: { createdAt: 'desc' },
      }),
      prisma.adminActivityLog.count({ where }),
    ]);

    res.json({
      success: true,
      data: logs,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('Admin activity logs error:', error);
    res.status(500).json({ success: false, error: 'Failed to get activity logs' });
  }
});

export default router;

