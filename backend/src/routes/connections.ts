import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// List connections
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const connections = await prisma.userConnection.findMany({
      where: {
        OR: [
          { originatorId: req.user!.id },
          { recipientId: req.user!.id },
        ],
      },
      include: {
        originator: {
          select: {
            id: true,
            uuid: true,
            firstName: true,
            lastName: true,
            email: true,
            profileImage: true,
            trade: {
              select: { companyName: true, tradeName: true },
            },
            owner: true,
          },
        },
        recipient: {
          select: {
            id: true,
            uuid: true,
            firstName: true,
            lastName: true,
            email: true,
            profileImage: true,
            trade: {
              select: { companyName: true, tradeName: true },
            },
            owner: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Transform to show the "other" user
    const transformed = connections.map(conn => {
      const isOriginator = conn.originatorId === req.user!.id;
      return {
        id: conn.id,
        status: conn.status,
        createdAt: conn.createdAt,
        user: isOriginator ? conn.recipient : conn.originator,
        isSentByMe: isOriginator,
      };
    });

    res.json(transformed);
  } catch (error) {
    console.error('List connections error:', error);
    res.status(500).json({ error: { message: 'Failed to list connections' } });
  }
});

// Create connection request
router.post('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { recipientId, recipientEmail } = req.body;

    let targetUserId = recipientId;

    // If email provided, find or invite user
    if (recipientEmail && !recipientId) {
      const existingUser = await prisma.user.findUnique({
        where: { email: recipientEmail },
      });

      if (existingUser) {
        targetUserId = existingUser.id;
      } else {
        // Create invite instead
        const invite = await prisma.invite.create({
          data: {
            email: recipientEmail,
            inviterId: req.user!.id,
            code: uuidv4().slice(0, 12).toUpperCase(),
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        });

        return res.status(201).json({ invite, message: 'Invitation sent' });
      }
    }

    if (!targetUserId) {
      return res.status(400).json({ error: { message: 'Recipient required' } });
    }

    // Check for existing connection
    const existing = await prisma.userConnection.findFirst({
      where: {
        OR: [
          { originatorId: req.user!.id, recipientId: targetUserId },
          { originatorId: targetUserId, recipientId: req.user!.id },
        ],
      },
    });

    if (existing) {
      return res.status(400).json({ error: { message: 'Connection already exists' } });
    }

    const connection = await prisma.userConnection.create({
      data: {
        originatorId: req.user!.id,
        recipientId: targetUserId,
        status: 'pending',
      },
      include: {
        recipient: {
          select: { firstName: true, lastName: true, email: true },
        },
      },
    });

    // Create notification
    await prisma.notification.create({
      data: {
        type: 'connection_request',
        description: 'You have a new connection request',
        link: '/connections',
        actionedById: req.user!.id,
        actionedToId: targetUserId,
      },
    });

    res.status(201).json(connection);
  } catch (error) {
    console.error('Create connection error:', error);
    res.status(500).json({ error: { message: 'Failed to create connection' } });
  }
});

// Accept connection
router.put('/:id/accept', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const connection = await prisma.userConnection.findUnique({
      where: { id: parseInt(id) },
    });

    if (!connection || connection.recipientId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const updated = await prisma.userConnection.update({
      where: { id: parseInt(id) },
      data: { status: 'connected' },
    });

    // Notify originator
    await prisma.notification.create({
      data: {
        type: 'connection_accepted',
        description: 'Your connection request was accepted',
        link: '/connections',
        actionedById: req.user!.id,
        actionedToId: connection.originatorId,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error('Accept connection error:', error);
    res.status(500).json({ error: { message: 'Failed to accept connection' } });
  }
});

// Reject connection
router.put('/:id/reject', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const connection = await prisma.userConnection.findUnique({
      where: { id: parseInt(id) },
    });

    if (!connection || connection.recipientId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const updated = await prisma.userConnection.update({
      where: { id: parseInt(id) },
      data: { status: 'rejected' },
    });

    res.json(updated);
  } catch (error) {
    console.error('Reject connection error:', error);
    res.status(500).json({ error: { message: 'Failed to reject connection' } });
  }
});

// Delete connection
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const connection = await prisma.userConnection.findUnique({
      where: { id: parseInt(id) },
    });

    if (!connection || (connection.originatorId !== req.user!.id && connection.recipientId !== req.user!.id)) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.userConnection.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Connection removed' });
  } catch (error) {
    console.error('Delete connection error:', error);
    res.status(500).json({ error: { message: 'Failed to delete connection' } });
  }
});

// List invites
router.get('/invites', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const invites = await prisma.invite.findMany({
      where: { inviterId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json(invites);
  } catch (error) {
    console.error('List invites error:', error);
    res.status(500).json({ error: { message: 'Failed to list invites' } });
  }
});

// Create invite
router.post('/invites', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { email, jobId } = req.body;

    const invite = await prisma.invite.create({
      data: {
        email,
        inviterId: req.user!.id,
        jobId: jobId ? parseInt(jobId) : null,
        code: uuidv4().slice(0, 12).toUpperCase(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    });

    res.status(201).json(invite);
  } catch (error) {
    console.error('Create invite error:', error);
    res.status(500).json({ error: { message: 'Failed to create invite' } });
  }
});

// Accept invite (by code)
router.post('/invites/accept', async (req: AuthRequest, res: Response) => {
  try {
    const { code, userId } = req.body;

    const invite = await prisma.invite.findUnique({
      where: { code },
    });

    if (!invite) {
      return res.status(404).json({ error: { message: 'Invite not found' } });
    }

    if (invite.expiresAt < new Date()) {
      return res.status(400).json({ error: { message: 'Invite expired' } });
    }

    if (invite.acceptedAt) {
      return res.status(400).json({ error: { message: 'Invite already accepted' } });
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

    res.json({ message: 'Invite accepted' });
  } catch (error) {
    console.error('Accept invite error:', error);
    res.status(500).json({ error: { message: 'Failed to accept invite' } });
  }
});

// Delete invite
router.delete('/invites/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const invite = await prisma.invite.findUnique({
      where: { id: parseInt(id) },
    });

    if (!invite || invite.inviterId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.invite.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Invite deleted' });
  } catch (error) {
    console.error('Delete invite error:', error);
    res.status(500).json({ error: { message: 'Failed to delete invite' } });
  }
});

// Search homeowners (for contract creation)
router.get('/homeowners', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { search } = req.query;

    // Get user's connections
    const connections = await prisma.userConnection.findMany({
      where: {
        status: 'connected',
        OR: [
          { originatorId: req.user!.id },
          { recipientId: req.user!.id },
        ],
      },
    });

    const connectedUserIds = connections.map(c => 
      c.originatorId === req.user!.id ? c.recipientId : c.originatorId
    );

    const where: any = {
      userId: { in: connectedUserIds },
    };

    if (search) {
      where.OR = [
        { contactName: { contains: search as string, mode: 'insensitive' } },
        { contactSurname: { contains: search as string, mode: 'insensitive' } },
        { contactEmail: { contains: search as string, mode: 'insensitive' } },
        { user: { email: { contains: search as string, mode: 'insensitive' } } },
      ];
    }

    const owners = await prisma.owner.findMany({
      where,
      include: {
        user: {
          select: { firstName: true, lastName: true, email: true, profileImage: true },
        },
        addresses: { where: { isPrimary: true }, take: 1 },
      },
      take: 20,
    });

    res.json(owners);
  } catch (error) {
    console.error('Search homeowners error:', error);
    res.status(500).json({ error: { message: 'Failed to search homeowners' } });
  }
});

export default router;

