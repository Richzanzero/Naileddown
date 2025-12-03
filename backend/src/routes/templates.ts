import { Router, Response } from 'express';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// ========== WORK DESCRIPTION TEMPLATES ==========

// List work description templates
router.get('/work-descriptions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const templates = await prisma.workDescriptionTemplate.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json(templates);
  } catch (error) {
    console.error('List work description templates error:', error);
    res.status(500).json({ error: { message: 'Failed to list templates' } });
  }
});

// Create work description template
router.post('/work-descriptions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { description, price } = req.body;

    const template = await prisma.workDescriptionTemplate.create({
      data: {
        userId: req.user!.id,
        description,
        price: price || 0,
      },
    });

    res.status(201).json(template);
  } catch (error) {
    console.error('Create work description template error:', error);
    res.status(500).json({ error: { message: 'Failed to create template' } });
  }
});

// Update work description template
router.put('/work-descriptions/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { description, price } = req.body;

    const template = await prisma.workDescriptionTemplate.findUnique({
      where: { id: parseInt(id) },
    });

    if (!template || template.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    const updated = await prisma.workDescriptionTemplate.update({
      where: { id: parseInt(id) },
      data: { description, price },
    });

    res.json(updated);
  } catch (error) {
    console.error('Update work description template error:', error);
    res.status(500).json({ error: { message: 'Failed to update template' } });
  }
});

// Delete work description template
router.delete('/work-descriptions/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const template = await prisma.workDescriptionTemplate.findUnique({
      where: { id: parseInt(id) },
    });

    if (!template || template.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.workDescriptionTemplate.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Template deleted' });
  } catch (error) {
    console.error('Delete work description template error:', error);
    res.status(500).json({ error: { message: 'Failed to delete template' } });
  }
});

// ========== EXCLUSION TEMPLATES ==========

// List exclusion templates
router.get('/exclusions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const templates = await prisma.exclusionTemplate.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json(templates);
  } catch (error) {
    console.error('List exclusion templates error:', error);
    res.status(500).json({ error: { message: 'Failed to list templates' } });
  }
});

// Create exclusion template
router.post('/exclusions', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { exclusion } = req.body;

    const template = await prisma.exclusionTemplate.create({
      data: {
        userId: req.user!.id,
        exclusion,
      },
    });

    res.status(201).json(template);
  } catch (error) {
    console.error('Create exclusion template error:', error);
    res.status(500).json({ error: { message: 'Failed to create template' } });
  }
});

// Delete exclusion template
router.delete('/exclusions/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const template = await prisma.exclusionTemplate.findUnique({
      where: { id: parseInt(id) },
    });

    if (!template || template.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.exclusionTemplate.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Template deleted' });
  } catch (error) {
    console.error('Delete exclusion template error:', error);
    res.status(500).json({ error: { message: 'Failed to delete template' } });
  }
});

// ========== WARRANTY TEMPLATES ==========

// List warranty templates
router.get('/warranties', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const templates = await prisma.warrantyTemplate.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });

    res.json(templates);
  } catch (error) {
    console.error('List warranty templates error:', error);
    res.status(500).json({ error: { message: 'Failed to list templates' } });
  }
});

// Create warranty template
router.post('/warranties', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { description, conditions } = req.body;

    const template = await prisma.warrantyTemplate.create({
      data: {
        userId: req.user!.id,
        description,
        conditions,
      },
    });

    res.status(201).json(template);
  } catch (error) {
    console.error('Create warranty template error:', error);
    res.status(500).json({ error: { message: 'Failed to create template' } });
  }
});

// Delete warranty template
router.delete('/warranties/:id', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const template = await prisma.warrantyTemplate.findUnique({
      where: { id: parseInt(id) },
    });

    if (!template || template.userId !== req.user!.id) {
      return res.status(403).json({ error: { message: 'Unauthorized' } });
    }

    await prisma.warrantyTemplate.delete({
      where: { id: parseInt(id) },
    });

    res.json({ message: 'Template deleted' });
  } catch (error) {
    console.error('Delete warranty template error:', error);
    res.status(500).json({ error: { message: 'Failed to delete template' } });
  }
});

// ========== SKILLS ==========

// List all skills
router.get('/skills', async (req, res: Response) => {
  try {
    const skills = await prisma.skill.findMany({
      orderBy: { skillName: 'asc' },
    });

    res.json(skills);
  } catch (error) {
    console.error('List skills error:', error);
    res.status(500).json({ error: { message: 'Failed to list skills' } });
  }
});

// ========== CATEGORIES ==========

// List all categories
router.get('/categories', async (req, res: Response) => {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { name: 'asc' },
    });

    res.json(categories);
  } catch (error) {
    console.error('List categories error:', error);
    res.status(500).json({ error: { message: 'Failed to list categories' } });
  }
});

export default router;

