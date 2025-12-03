import { Router, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import prisma from '../lib/prisma.js';
import { authenticate, AuthRequest } from '../middleware/auth.js';

const router = Router();

// Ensure upload directories exist
const uploadDirs = ['uploads/profile', 'uploads/documents', 'uploads/images', 'uploads/defects', 'uploads/signatures'];
uploadDirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const type = (req as any).uploadType || 'images';
    cb(null, path.join(process.cwd(), `uploads/${type}`));
  },
  filename: (req, file, cb) => {
    const uniqueName = `${uuidv4()}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    
    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  },
});

// Upload profile image
router.post('/profile', authenticate, (req: AuthRequest, res: Response, next) => {
  (req as any).uploadType = 'profile';
  next();
}, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    const filePath = `/uploads/profile/${req.file.filename}`;

    // Update user profile image
    await prisma.user.update({
      where: { id: req.user!.id },
      data: { profileImage: filePath },
    });

    res.json({ url: filePath, filename: req.file.filename });
  } catch (error) {
    console.error('Upload profile image error:', error);
    res.status(500).json({ error: { message: 'Failed to upload profile image' } });
  }
});

// Upload document for contract
router.post('/document/:contractUuid', authenticate, (req: AuthRequest, res: Response, next) => {
  (req as any).uploadType = 'documents';
  next();
}, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    const { contractUuid } = req.params;
    const { label, description } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    const contract = await prisma.job.findUnique({
      where: { uuid: contractUuid },
    });

    if (!contract) {
      return res.status(404).json({ error: { message: 'Contract not found' } });
    }

    const filePath = `/uploads/documents/${req.file.filename}`;

    // Update contract documents JSON
    const currentDocs = (contract.documents as any[]) || [];
    const newDoc = {
      id: uuidv4(),
      fileName: filePath,
      originalName: req.file.originalname,
      label: label || req.file.originalname,
      description,
      uploadedAt: new Date().toISOString(),
    };

    await prisma.job.update({
      where: { uuid: contractUuid },
      data: {
        documents: [...currentDocs, newDoc],
      },
    });

    res.json(newDoc);
  } catch (error) {
    console.error('Upload document error:', error);
    res.status(500).json({ error: { message: 'Failed to upload document' } });
  }
});

// Upload image for contract
router.post('/image/:contractUuid', authenticate, (req: AuthRequest, res: Response, next) => {
  (req as any).uploadType = 'images';
  next();
}, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    const { contractUuid } = req.params;
    const { description } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    const contract = await prisma.job.findUnique({
      where: { uuid: contractUuid },
    });

    if (!contract) {
      return res.status(404).json({ error: { message: 'Contract not found' } });
    }

    const filePath = `/uploads/images/${req.file.filename}`;

    // Create job media record
    const media = await prisma.jobMedia.create({
      data: {
        jobId: contract.id,
        fileName: filePath,
        pictureName: req.file.originalname,
        description,
      },
    });

    // Also update images JSON
    const currentImages = (contract.images as any[]) || [];
    await prisma.job.update({
      where: { uuid: contractUuid },
      data: {
        images: [...currentImages, { id: media.id, url: filePath, description }],
      },
    });

    res.json({ id: media.id, url: filePath, description });
  } catch (error) {
    console.error('Upload image error:', error);
    res.status(500).json({ error: { message: 'Failed to upload image' } });
  }
});

// Upload defect image
router.post('/defect', authenticate, (req: AuthRequest, res: Response, next) => {
  (req as any).uploadType = 'defects';
  next();
}, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    const filePath = `/uploads/defects/${req.file.filename}`;

    res.json({ url: filePath, filename: req.file.filename });
  } catch (error) {
    console.error('Upload defect image error:', error);
    res.status(500).json({ error: { message: 'Failed to upload defect image' } });
  }
});

// Upload multiple files
router.post('/multiple', authenticate, (req: AuthRequest, res: Response, next) => {
  const type = req.query.type as string || 'images';
  (req as any).uploadType = type;
  next();
}, upload.array('files', 10), async (req: AuthRequest, res: Response) => {
  try {
    const files = req.files as Express.Multer.File[];
    
    if (!files || files.length === 0) {
      return res.status(400).json({ error: { message: 'No files uploaded' } });
    }

    const type = req.query.type as string || 'images';
    const results = files.map(file => ({
      url: `/uploads/${type}/${file.filename}`,
      originalName: file.originalname,
      filename: file.filename,
    }));

    res.json(results);
  } catch (error) {
    console.error('Upload multiple files error:', error);
    res.status(500).json({ error: { message: 'Failed to upload files' } });
  }
});

// Delete document from contract
router.delete('/document/:contractId/:docId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { contractId, docId } = req.params;

    const contract = await prisma.job.findUnique({
      where: { id: parseInt(contractId) },
    });

    if (!contract) {
      return res.status(404).json({ error: { message: 'Contract not found' } });
    }

    const currentDocs = (contract.documents as any[]) || [];
    const updatedDocs = currentDocs.filter((d: any) => d.id !== docId);

    await prisma.job.update({
      where: { id: parseInt(contractId) },
      data: { documents: updatedDocs },
    });

    res.json({ message: 'Document deleted' });
  } catch (error) {
    console.error('Delete document error:', error);
    res.status(500).json({ error: { message: 'Failed to delete document' } });
  }
});

// Delete image from contract
router.delete('/image/:imageId', authenticate, async (req: AuthRequest, res: Response) => {
  try {
    const { imageId } = req.params;

    await prisma.jobMedia.delete({
      where: { id: parseInt(imageId) },
    });

    res.json({ message: 'Image deleted' });
  } catch (error) {
    console.error('Delete image error:', error);
    res.status(500).json({ error: { message: 'Failed to delete image' } });
  }
});

// Generic file upload
router.post('/file', authenticate, upload.single('file'), async (req: AuthRequest, res: Response) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { message: 'No file uploaded' } });
    }

    const filePath = `/uploads/images/${req.file.filename}`;

    res.json({
      url: filePath,
      originalName: req.file.originalname,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    });
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ error: { message: 'Failed to upload file' } });
  }
});

export default router;

