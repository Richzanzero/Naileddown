import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../middleware/auth.js';

const router = Router();

// Get user by ID (admin or self)
router.get('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    // Check if user is requesting their own data or is admin
    if (req.user!.id !== userId && !req.user!.roles.includes('ROLE_ADMIN')) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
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
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: { message: 'Failed to get user' } });
  }
});

// Update user
router.put('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId && !req.user!.roles.includes('ROLE_ADMIN')) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const { firstName, lastName, phoneNo, dob, profileImage, notificationSettings } = req.body;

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

    res.json(user);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: { message: 'Failed to update user' } });
  }
});

// Update trade profile
router.put('/:id/trade', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const {
      companyName,
      companyUTR,
      vatNumber,
      tradeName,
      cisRegNo,
      advertisingDescription,
      otherSkills,
    } = req.body;

    const trade = await prisma.trade.upsert({
      where: { userId },
      update: {
        companyName,
        companyUTR,
        vatNumber,
        tradeName,
        cisRegNo,
        advertisingDescription,
        otherSkills,
      },
      create: {
        userId,
        companyName,
        companyUTR,
        vatNumber,
        tradeName,
        cisRegNo,
        advertisingDescription,
        otherSkills,
      },
    });

    res.json(trade);
  } catch (error) {
    console.error('Update trade error:', error);
    res.status(500).json({ error: { message: 'Failed to update trade profile' } });
  }
});

// Update owner profile
router.put('/:id/owner', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const {
      contactTitle,
      contactName,
      contactSurname,
      contactEmail,
      companyName,
      businessName,
    } = req.body;

    const owner = await prisma.owner.upsert({
      where: { userId },
      update: {
        contactTitle,
        contactName,
        contactSurname,
        contactEmail,
        companyName,
        businessName,
      },
      create: {
        userId,
        contactTitle,
        contactName,
        contactSurname,
        contactEmail,
        companyName,
        businessName,
      },
    });

    res.json(owner);
  } catch (error) {
    console.error('Update owner error:', error);
    res.status(500).json({ error: { message: 'Failed to update owner profile' } });
  }
});

// Change password
router.put('/:id/password', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: { message: 'Current and new password required' } });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: { message: 'Password must be at least 6 characters' } });
    }

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    const isValidPassword = await bcrypt.compare(currentPassword, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ error: { message: 'Current password is incorrect' } });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    });

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: { message: 'Failed to change password' } });
  }
});

// Add/update address
router.post('/:id/addresses', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const {
      addressId,
      addressLine1,
      addressLine2,
      addressLine3,
      addressTown,
      addressState,
      addressCountry,
      addressPostcode,
      latitude,
      longitude,
      isPrimary,
      forTrade,
    } = req.body;

    // Get trade or owner
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { trade: true, owner: true },
    });

    if (!user) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    const addressData = {
      addressLine1,
      addressLine2,
      addressLine3,
      addressTown,
      addressState,
      addressCountry,
      addressPostcode,
      latitude,
      longitude,
      isPrimary,
      tradeId: forTrade ? user.trade?.id : undefined,
      ownerId: !forTrade ? user.owner?.id : undefined,
    };

    let address;
    if (addressId) {
      address = await prisma.address.update({
        where: { id: addressId },
        data: addressData,
      });
    } else {
      address = await prisma.address.create({
        data: addressData,
      });
    }

    // If primary, unset other primary addresses
    if (isPrimary) {
      await prisma.address.updateMany({
        where: {
          id: { not: address.id },
          ...(forTrade ? { tradeId: user.trade?.id } : { ownerId: user.owner?.id }),
        },
        data: { isPrimary: false },
      });
    }

    res.json(address);
  } catch (error) {
    console.error('Add address error:', error);
    res.status(500).json({ error: { message: 'Failed to add address' } });
  }
});

// Get user addresses
router.get('/:id/addresses', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId && !req.user!.roles.includes('ROLE_ADMIN')) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { trade: true, owner: true },
    });

    if (!user) {
      return res.status(404).json({ error: { message: 'User not found' } });
    }

    const addresses = await prisma.address.findMany({
      where: {
        OR: [
          { tradeId: user.trade?.id },
          { ownerId: user.owner?.id },
        ],
      },
      orderBy: { isPrimary: 'desc' },
    });

    res.json(addresses);
  } catch (error) {
    console.error('Get addresses error:', error);
    res.status(500).json({ error: { message: 'Failed to get addresses' } });
  }
});

// Delete address
router.delete('/:id/addresses/:addressId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id, addressId } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.address.delete({
      where: { id: parseInt(addressId) },
    });

    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete address error:', error);
    res.status(500).json({ error: { message: 'Failed to delete address' } });
  }
});

// Update notification settings
router.put('/:id/settings/notifications', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const userId = parseInt(id);

    if (req.user!.id !== userId) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const { notificationSettings } = req.body;

    const user = await prisma.user.update({
      where: { id: userId },
      data: { notificationSettings },
      select: { notificationSettings: true },
    });

    res.json(user);
  } catch (error) {
    console.error('Update notification settings error:', error);
    res.status(500).json({ error: { message: 'Failed to update notification settings' } });
  }
});

// List all users (admin only)
router.get('/', authenticate, requireRole('ROLE_ADMIN'), async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', search } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where = search
      ? {
          OR: [
            { email: { contains: search as string, mode: 'insensitive' as const } },
            { firstName: { contains: search as string, mode: 'insensitive' as const } },
            { lastName: { contains: search as string, mode: 'insensitive' as const } },
          ],
        }
      : {};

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
          roles: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      data: users,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List users error:', error);
    res.status(500).json({ error: { message: 'Failed to list users' } });
  }
});

export default router;

