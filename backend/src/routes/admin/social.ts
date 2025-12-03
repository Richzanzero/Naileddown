import { Router, Response } from 'express';
import prisma from '../../lib/prisma.js';
import { authenticate, AuthRequest, requireRole } from '../../middleware/auth.js';

const router = Router();

// All social media admin routes require authentication and ROLE_ADMIN
router.use(authenticate);
router.use(requireRole('ROLE_ADMIN'));

// Available social platforms
const PLATFORMS = [
  { 
    value: 'facebook', 
    label: 'Facebook',
    icon: 'facebook',
    color: '#1877F2',
    features: ['pages', 'posts', 'insights'],
  },
  { 
    value: 'twitter', 
    label: 'X (Twitter)',
    icon: 'twitter',
    color: '#000000',
    features: ['tweets', 'analytics'],
  },
  { 
    value: 'instagram', 
    label: 'Instagram',
    icon: 'instagram',
    color: '#E4405F',
    features: ['posts', 'stories', 'insights'],
  },
  { 
    value: 'linkedin', 
    label: 'LinkedIn',
    icon: 'linkedin',
    color: '#0A66C2',
    features: ['posts', 'company_page'],
  },
  { 
    value: 'youtube', 
    label: 'YouTube',
    icon: 'youtube',
    color: '#FF0000',
    features: ['videos', 'channel'],
  },
  { 
    value: 'tiktok', 
    label: 'TikTok',
    icon: 'tiktok',
    color: '#000000',
    features: ['videos'],
  },
];

// Get available platforms
router.get('/platforms', async (req: AuthRequest, res: Response) => {
  res.json({ success: true, data: PLATFORMS });
});

// ============================================
// SOCIAL MEDIA CONFIGURATIONS
// ============================================

// List all social media configs
router.get('/configs', async (req: AuthRequest, res: Response) => {
  try {
    const configs = await prisma.socialMediaConfig.findMany({
      orderBy: { platform: 'asc' },
      select: {
        id: true,
        uuid: true,
        platform: true,
        displayName: true,
        profileUrl: true,
        pageId: true,
        isActive: true,
        autoPost: true,
        lastSyncAt: true,
        settings: true,
        createdAt: true,
        updatedAt: true,
        // Exclude sensitive fields
      },
    });

    // Add platform metadata
    const configsWithMeta = configs.map(config => ({
      ...config,
      platformMeta: PLATFORMS.find(p => p.value === config.platform),
    }));

    res.json({ success: true, data: configsWithMeta });
  } catch (error) {
    console.error('List social configs error:', error);
    res.status(500).json({ success: false, error: 'Failed to list social media configurations' });
  }
});

// Get single config
router.get('/configs/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const config = await prisma.socialMediaConfig.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        uuid: true,
        platform: true,
        displayName: true,
        profileUrl: true,
        pageId: true,
        isActive: true,
        autoPost: true,
        lastSyncAt: true,
        settings: true,
        createdAt: true,
        updatedAt: true,
        // Show that keys exist but not their values
        apiKey: true,
        apiSecret: true,
        accessToken: true,
        refreshToken: true,
      },
    });

    if (!config) {
      return res.status(404).json({ success: false, error: 'Configuration not found' });
    }

    // Mask sensitive fields
    const maskedConfig = {
      ...config,
      apiKey: config.apiKey ? '••••••••' + config.apiKey.slice(-4) : null,
      apiSecret: config.apiSecret ? '••••••••' + config.apiSecret.slice(-4) : null,
      accessToken: config.accessToken ? '••••••••' : null,
      refreshToken: config.refreshToken ? '••••••••' : null,
      hasCredentials: !!(config.apiKey && config.apiSecret),
      hasTokens: !!(config.accessToken),
      platformMeta: PLATFORMS.find(p => p.value === config.platform),
    };

    res.json({ success: true, data: maskedConfig });
  } catch (error) {
    console.error('Get social config error:', error);
    res.status(500).json({ success: false, error: 'Failed to get configuration' });
  }
});

// Create or update config
router.post('/configs', async (req: AuthRequest, res: Response) => {
  try {
    const {
      platform,
      displayName,
      profileUrl,
      apiKey,
      apiSecret,
      accessToken,
      refreshToken,
      pageId,
      isActive,
      autoPost,
      settings,
    } = req.body;

    if (!platform || !displayName) {
      return res.status(400).json({ 
        success: false, 
        error: 'Platform and display name are required' 
      });
    }

    // Check if platform config exists
    const existingConfig = await prisma.socialMediaConfig.findUnique({
      where: { platform },
    });

    let config;
    if (existingConfig) {
      // Update existing
      const updateData: any = {
        displayName,
        profileUrl,
        isActive: isActive ?? existingConfig.isActive,
        autoPost: autoPost ?? existingConfig.autoPost,
      };

      // Only update credentials if provided
      if (apiKey) updateData.apiKey = apiKey;
      if (apiSecret) updateData.apiSecret = apiSecret;
      if (accessToken) updateData.accessToken = accessToken;
      if (refreshToken) updateData.refreshToken = refreshToken;
      if (pageId !== undefined) updateData.pageId = pageId;
      if (settings !== undefined) updateData.settings = settings;

      config = await prisma.socialMediaConfig.update({
        where: { platform },
        data: updateData,
      });
    } else {
      // Create new
      config = await prisma.socialMediaConfig.create({
        data: {
          platform,
          displayName,
          profileUrl,
          apiKey,
          apiSecret,
          accessToken,
          refreshToken,
          pageId,
          isActive: isActive ?? false,
          autoPost: autoPost ?? false,
          settings,
        },
      });
    }

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: existingConfig ? 'UPDATE_SOCIAL_CONFIG' : 'CREATE_SOCIAL_CONFIG',
        entityType: 'social_media_config',
        entityId: config.id,
        details: { platform },
      },
    });

    res.json({ success: true, data: { id: config.id, platform: config.platform } });
  } catch (error) {
    console.error('Create/update social config error:', error);
    res.status(500).json({ success: false, error: 'Failed to save configuration' });
  }
});

// Toggle config active status
router.post('/configs/:id/toggle', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const config = await prisma.socialMediaConfig.findUnique({ where: { id: parseInt(id) } });
    if (!config) {
      return res.status(404).json({ success: false, error: 'Configuration not found' });
    }

    const updated = await prisma.socialMediaConfig.update({
      where: { id: parseInt(id) },
      data: { isActive: !config.isActive },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: updated.isActive ? 'ENABLE_SOCIAL_CONFIG' : 'DISABLE_SOCIAL_CONFIG',
        entityType: 'social_media_config',
        entityId: parseInt(id),
        details: { platform: config.platform },
      },
    });

    res.json({ success: true, data: { id: updated.id, isActive: updated.isActive } });
  } catch (error) {
    console.error('Toggle social config error:', error);
    res.status(500).json({ success: false, error: 'Failed to toggle configuration' });
  }
});

// Delete config
router.delete('/configs/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const config = await prisma.socialMediaConfig.findUnique({ where: { id: parseInt(id) } });
    if (!config) {
      return res.status(404).json({ success: false, error: 'Configuration not found' });
    }

    await prisma.socialMediaConfig.delete({ where: { id: parseInt(id) } });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_SOCIAL_CONFIG',
        entityType: 'social_media_config',
        entityId: parseInt(id),
        details: { platform: config.platform },
      },
    });

    res.json({ success: true, message: 'Configuration deleted successfully' });
  } catch (error) {
    console.error('Delete social config error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete configuration' });
  }
});

// ============================================
// SOCIAL MEDIA POSTS
// ============================================

// List posts
router.get('/posts', async (req: AuthRequest, res: Response) => {
  try {
    const { 
      page = '1', 
      limit = '20',
      platform,
      status,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;
    
    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

    const where: any = {};
    if (platform) where.platform = platform;
    if (status) where.status = status;

    const orderBy: any = {};
    orderBy[sortBy as string] = sortOrder;

    const [posts, total] = await Promise.all([
      prisma.socialMediaPost.findMany({
        where,
        skip,
        take: parseInt(limit as string),
        orderBy,
      }),
      prisma.socialMediaPost.count({ where }),
    ]);

    res.json({
      success: true,
      data: posts,
      meta: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    console.error('List social posts error:', error);
    res.status(500).json({ success: false, error: 'Failed to list posts' });
  }
});

// Create post (draft or scheduled)
router.post('/posts', async (req: AuthRequest, res: Response) => {
  try {
    const {
      platform,
      content,
      mediaUrls,
      scheduledFor,
      status = 'draft',
    } = req.body;

    if (!platform || !content) {
      return res.status(400).json({ 
        success: false, 
        error: 'Platform and content are required' 
      });
    }

    // Check if platform is configured
    const config = await prisma.socialMediaConfig.findUnique({
      where: { platform },
    });

    if (!config || !config.isActive) {
      return res.status(400).json({ 
        success: false, 
        error: 'Platform is not configured or inactive' 
      });
    }

    const post = await prisma.socialMediaPost.create({
      data: {
        platform,
        content,
        mediaUrls,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
        status: scheduledFor ? 'scheduled' : status,
        createdById: req.user!.id,
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'CREATE_SOCIAL_POST',
        entityType: 'social_media_post',
        entityId: post.id,
        details: { platform, status: post.status },
      },
    });

    res.status(201).json({ success: true, data: post });
  } catch (error) {
    console.error('Create social post error:', error);
    res.status(500).json({ success: false, error: 'Failed to create post' });
  }
});

// Update post
router.put('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { content, mediaUrls, scheduledFor, status } = req.body;

    const existingPost = await prisma.socialMediaPost.findUnique({ where: { id: parseInt(id) } });
    if (!existingPost) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Can't edit published posts
    if (existingPost.status === 'published') {
      return res.status(400).json({ success: false, error: 'Cannot edit published posts' });
    }

    const updateData: any = {};
    if (content !== undefined) updateData.content = content;
    if (mediaUrls !== undefined) updateData.mediaUrls = mediaUrls;
    if (scheduledFor !== undefined) {
      updateData.scheduledFor = scheduledFor ? new Date(scheduledFor) : null;
      if (scheduledFor && status !== 'draft') {
        updateData.status = 'scheduled';
      }
    }
    if (status !== undefined) updateData.status = status;

    const post = await prisma.socialMediaPost.update({
      where: { id: parseInt(id) },
      data: updateData,
    });

    res.json({ success: true, data: post });
  } catch (error) {
    console.error('Update social post error:', error);
    res.status(500).json({ success: false, error: 'Failed to update post' });
  }
});

// Delete post
router.delete('/posts/:id', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.socialMediaPost.findUnique({ where: { id: parseInt(id) } });
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    // Can't delete published posts (should be archived instead)
    if (post.status === 'published') {
      return res.status(400).json({ 
        success: false, 
        error: 'Cannot delete published posts. Archive them instead.' 
      });
    }

    await prisma.socialMediaPost.delete({ where: { id: parseInt(id) } });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'DELETE_SOCIAL_POST',
        entityType: 'social_media_post',
        entityId: parseInt(id),
        details: { platform: post.platform },
      },
    });

    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete social post error:', error);
    res.status(500).json({ success: false, error: 'Failed to delete post' });
  }
});

// Publish post immediately
router.post('/posts/:id/publish', async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const post = await prisma.socialMediaPost.findUnique({ where: { id: parseInt(id) } });
    if (!post) {
      return res.status(404).json({ success: false, error: 'Post not found' });
    }

    if (post.status === 'published') {
      return res.status(400).json({ success: false, error: 'Post is already published' });
    }

    // Check if platform is configured
    const config = await prisma.socialMediaConfig.findUnique({
      where: { platform: post.platform },
    });

    if (!config || !config.isActive) {
      return res.status(400).json({ 
        success: false, 
        error: 'Platform is not configured or inactive' 
      });
    }

    // TODO: Actually publish to the social platform using their API
    // This would involve:
    // 1. Using the stored API credentials
    // 2. Making API calls to the respective platforms
    // 3. Storing the external post ID for tracking

    // For now, just mark as published (placeholder)
    const updatedPost = await prisma.socialMediaPost.update({
      where: { id: parseInt(id) },
      data: {
        status: 'published',
        publishedAt: new Date(),
        // externalPostId would be set here after actual API call
      },
    });

    // Log admin action
    await prisma.adminActivityLog.create({
      data: {
        userId: req.user!.id,
        action: 'PUBLISH_SOCIAL_POST',
        entityType: 'social_media_post',
        entityId: parseInt(id),
        details: { platform: post.platform },
      },
    });

    res.json({ success: true, data: updatedPost });
  } catch (error) {
    console.error('Publish social post error:', error);
    res.status(500).json({ success: false, error: 'Failed to publish post' });
  }
});

export default router;

