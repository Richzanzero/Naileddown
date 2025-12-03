import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../env.local') });

import authRoutes from './routes/auth.js';
import userRoutes from './routes/users.js';
import contractRoutes from './routes/contracts.js';
import classifiedRoutes from './routes/classifieds.js';
import connectionRoutes from './routes/connections.js';
import defectRoutes from './routes/defects.js';
import notificationRoutes from './routes/notifications.js';
import transactionRoutes from './routes/transactions.js';
import uploadRoutes from './routes/uploads.js';
import templateRoutes from './routes/templates.js';
import publicRoutes from './routes/public.js';

// Admin routes
import adminRoutes from './routes/admin/index.js';
import adminBlogRoutes from './routes/admin/blog.js';
import adminPagesRoutes from './routes/admin/pages.js';
import adminSocialRoutes from './routes/admin/social.js';
import adminSettingsRoutes from './routes/admin/settings.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files for uploads
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/contracts', contractRoutes);
app.use('/api/classifieds', classifiedRoutes);
app.use('/api/connections', connectionRoutes);
app.use('/api/defects', defectRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/public', publicRoutes);

// Admin Routes
app.use('/api/admin', adminRoutes);
app.use('/api/admin/blog', adminBlogRoutes);
app.use('/api/admin/pages', adminPagesRoutes);
app.use('/api/admin/social', adminSocialRoutes);
app.use('/api/admin/settings', adminSettingsRoutes);

// Error handling middleware
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal server error',
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    },
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: { message: 'Not found' } });
});

app.listen(PORT, () => {
  console.log(`🚀 Naileddown API running on http://localhost:${PORT}`);
});

export default app;

