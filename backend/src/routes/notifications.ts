import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// List notifications for current user
router.get('/', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { page = '1', limit = '20', unreadOnly } = req.query;
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {
      actionedToId: req.user!.id,
    };

    if (unreadOnly === 'true') {
      where.markAsRead = false;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        include: {
          actionedBy: {
            select: { firstName: true, lastName: true, profileImage: true },
          },
          job: {
            select: { uuid: true, jobNickName: true },
          },
        },
        orderBy: { sentAt: 'desc' },
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: { actionedToId: req.user!.id, markAsRead: false },
      }),
    ]);

    res.json({
      data: notifications,
      meta: {
        total,
        unreadCount,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List notifications error:', error);
    res.status(500).json({ error: { message: 'Failed to list notifications' } });
  }
});

// Get unread count
router.get('/unread-count', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const count = await prisma.notification.count({
      where: { actionedToId: req.user!.id, markAsRead: false },
    });

    res.json({ count });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: { message: 'Failed to get unread count' } });
  }
});

// Mark notification as read
router.put('/:id/read', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.update({
      where: { id: parseInt(id) },
      data: { markAsRead: true },
    });

    res.json(notification);
  } catch (error) {
    console.error('Mark as read error:', error);
    res.status(500).json({ error: { message: 'Failed to mark as read' } });
  }
});

// Mark all notifications as read
router.post('/mark-all-read', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    await prisma.notification.updateMany({
      where: { actionedToId: req.user!.id, markAsRead: false },
      data: { markAsRead: true },
    });

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all as read error:', error);
    res.status(500).json({ error: { message: 'Failed to mark all as read' } });
  }
});

// Mark contract notifications as read
router.post('/contracts/:jobId/mark-all-read', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { jobId } = req.params;

    await prisma.notification.updateMany({
      where: {
        actionedToId: req.user!.id,
        jobId: parseInt(jobId),
        markAsRead: false,
      },
      data: { markAsRead: true },
    });

    res.json({ message: 'Contract notifications marked as read' });
  } catch (error) {
    console.error('Mark contract notifications as read error:', error);
    res.status(500).json({ error: { message: 'Failed to mark as read' } });
  }
});

// Delete notification
router.delete('/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const notification = await prisma.notification.findUnique({
      where: { id: parseInt(id) },
    });

    if (!notification || notification.actionedToId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.notification.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: { message: 'Failed to delete notification' } });
  }
});

export default router;

