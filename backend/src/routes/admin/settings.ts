import { Router, Response } from 'express';
import prisma from '../../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

// All settings admin routes require authentication and ROLE_ADMIN
router.use(authenticate);
router.use(requireRole('ROLE_ADMIN'));

// Setting groups for organization
const SETTING_GROUPS = [
  { value: 'general', label: 'General Settings' },
  { value: 'seo', label: 'SEO & Meta' },
  { value: 'email', label: 'Email Settings' },
  { value: 'payments', label: 'Payment Settings' },
  { value: 'notifications', label: 'Notification Settings' },
  { value: 'security', label: 'Security Settings' },
  { value: 'appearance', label: 'Appearance' },
  { value: 'integrations', label: 'Third-party Integrations' },
];

// Get available setting groups
router.get('/groups', async (req: AuthRequest, res: Response) => {
  res.json({ success: true, data: SETTING_GROUPS });
});

// List all settings
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const { group } = req.query;

    const where: any = {};
    if (group) where.group = group;

    const settings = await prisma.siteSetting.findMany({
      where,
      orderBy: [{ group: 'asc' }, { key: 'asc' }],
    });

    // Group settings by group
    const groupedSettings = settings.reduce((acc: any, setting) => {
      if (!acc[setting.group]) {
        acc[setting.group] = [];
      }
      acc[setting.group].push({
        ...setting,
        value: setting.type === 'json' ? JSON.parse(setting.value) : setting.value,
      });
      return acc;
    }, {});

    res.json({ success: true, data: groupedSettings });
  } catch (error) {
    console.error('List settings error:', error);
    res.status(500).json({ success: false, error: 'Failed to list settings' });
  }
});

// Get single setting by key
router.get('/key/:key', async (req: AuthRequest, res: Response) => {
  try {
    const { key } = req.params;

    const setting = await prisma.siteSetting.findUnique({
      where: { key },
    });

    if (!setting) {
      return res.status(404).json({ success: false, error: 'Setting not found' });
    }

    res.json({
      success: true,
      data: {
        ...setting,
        value: setting.type === 'json' ? JSON.parse(setting.value) : setting.value,
      },
    });
  } catch (error) {
    console.error('Get setting error:', error);
    res.status(500).json({ success: false, error: 'Failed to get setting' });
  }
});

// Create or update setting
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const {
      key,
      value,
      type = 'string',
      group = 'general',
      label,
      description,
      isPublic = false,
    } = req.body;

    if (!key || value === undefined || !label) {
      return res.status(400).json({ 
        success: false, 
        error: 'Key, value, and label are required' 
      });
    }

    // Validate key format (alphanumeric with underscores)
    if (!/^[a-z][a-z0-9_]*$/.test(key)) {
      return res.status(400).json({ 
        success: false, 
        error: 'Key must start with a letter and contain only lowercase letters, numbers, and underscores' 
      });
    }

    // Convert value to string for storage
    const stringValue = type === 'json' ? JSON.stringify(value) : String(value);

    const setting = await prisma.siteSetting.upsert({
      where: { key },
      update: {
        value: stringValue,
        type,
        group,
        label,
        description,
        isPublic,
      },
      create: {
        key,
        value: stringValue,
        type,
        group,
        label,
        description,
        isPublic,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'UPDATE_SITE_SETTING',
        entityType: 'site_setting',
        entityId: setting.id,
        details: { key, group },
      },
    });

    res.json({
      success: true,
      data: {
        ...setting,
        value: setting.type === 'json' ? JSON.parse(setting.value) : setting.value,
      },
    });
  } catch (error) {
    console.error('Create/update setting error:', error);
    res.status(500).json({ success: false, error: 'Failed to save setting' });
  }
});

// Bulk update settings
router.post('/bulk', async (req: AuthRequest, res: Response) => {
  try {
    const { settings } = req.body;

    if (!Array.isArray(settings) || settings.length === 0) {
      return res.status(400).json({ success: false, error: 'Settings array is required' });
    }

    const results = await Promise.all(
      settings.map(async (setting: any) => {
        const stringValue = setting.type === 'json' 
          ? JSON.stringify(setting.value) 
          : String(setting.value);

        return prisma.siteSetting.upsert({
          where: { key: setting.key },
          update: {
            value: stringValue,
            ...(setting.type && { type: setting.type }),
            ...(setting.group && { group: setting.group }),
            ...(setting.label && { label: setting.label }),
            ...(setting.description !== undefined && { description: setting.description }),
            ...(setting.isPublic !== undefined && { isPublic: setting.isPublic }),
          },
          create: {
            key: setting.key,
            value: stringValue,
            type: setting.type || 'string',
            group: setting.group || 'general',
            label: setting.label || setting.key,
            description: setting.description,
            isPublic: setting.isPublic || false,
          },
        });
      })
    );

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'BULK_UPDATE_SITE_SETTINGS',
        entityType: 'site_setting',
        details: { keys: settings.map((s: any) => s.key) },
      },
    });

    res.json({ success: true, data: { updated: results.length } });
  } catch (error) {
    console.error('Bulk update settings error:', error);
    res.status(500).json({ success: false, error: 'Failed to bulk update settings' });
  }
});

// Delete setting
router.delete('/key/:key', async (req: AuthRequest, res: Response) => {
  try {
    const { key } = req.params;

    const setting = await prisma.siteSetting.findUnique({ where: { key } });
    if (!setting) {
      return res.status(404).json({ success: false, error: 'Setting not found' });
    }

    await prisma.siteSetting.delete({ where: { key } });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_SITE_SETTING',
        entityType: 'site_setting',
        entityId: setting.id,
        details: { key },
      },
    });

    res.json({ success: true, message: 'Setting deleted successfully' });
  } catch (error) {
    console.error('Delete setting error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete setting' });
  }
});

// Initialize default settings
router.post('/initialize', async (req: AuthRequest, res: Response) => {
  try {
    const defaultSettings = [
      // General
      { key: 'site_name', value: 'Naileddown', type: 'string', group: 'general', label: 'Site Name', isPublic: true },
      { key: 'site_tagline', value: 'Contract Management for UK Trades', type: 'string', group: 'general', label: 'Site Tagline', isPublic: true },
      { key: 'contact_email', value: 'contact@naileddown.co.uk', type: 'string', group: 'general', label: 'Contact Email', isPublic: true },
      { key: 'support_phone', value: '', type: 'string', group: 'general', label: 'Support Phone', isPublic: true },
      
      // SEO
      { key: 'meta_title', value: 'Naileddown - Contract Management for UK Trades', type: 'string', group: 'seo', label: 'Default Meta Title', isPublic: true },
      { key: 'meta_description', value: 'Digital contract creation, signing, and management for UK trades, contractors and property owners.', type: 'string', group: 'seo', label: 'Default Meta Description', isPublic: true },
      { key: 'google_analytics_id', value: '', type: 'string', group: 'seo', label: 'Google Analytics ID', isPublic: false },
      
      // Email
      { key: 'email_from_name', value: 'Naileddown', type: 'string', group: 'email', label: 'Email From Name', isPublic: false },
      { key: 'email_from_address', value: 'noreply@naileddown.co.uk', type: 'string', group: 'email', label: 'Email From Address', isPublic: false },
      
      // Appearance
      { key: 'primary_color', value: '#2563EB', type: 'string', group: 'appearance', label: 'Primary Color', isPublic: true },
      { key: 'logo_url', value: '', type: 'string', group: 'appearance', label: 'Logo URL', isPublic: true },
      { key: 'favicon_url', value: '', type: 'string', group: 'appearance', label: 'Favicon URL', isPublic: true },
    ];

    let created = 0;
    let skipped = 0;

    for (const setting of defaultSettings) {
      const existing = await prisma.siteSetting.findUnique({ where: { key: setting.key } });
      if (!existing) {
        await prisma.siteSetting.create({
          data: {
            ...setting,
            description: `Default ${setting.label}`,
          },
        });
        created++;
      } else {
        skipped++;
      }
    }

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'INITIALIZE_SITE_SETTINGS',
        entityType: 'site_setting',
        details: { created, skipped },
      },
    });

    res.json({ 
      success: true, 
      message: `Initialized settings: ${created} created, ${skipped} already existed` 
    });
  } catch (error) {
    console.error('Initialize settings error:', error);
    res.status(500).json({ success: false, error: 'Failed to initialize settings' });
  }
});

export default router;

