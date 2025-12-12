import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, adminOnly } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Configure multer for file uploads
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only images are allowed'));
    }
    cb(null, true);
  },
});

// Apply adminOnly middleware to all admin routes
router.use(adminOnly);

// Products CRUD
router.post('/products', upload.single('image'), async (req: AuthRequest, res) => {
  const { name, description, price, inventory, category } = req.body;

  if (!name || !price || !category) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

  const product = await prisma.product.create({
    data: {
      name,
      description: description || null,
      price: parseFloat(price),
      inventory: parseInt(inventory) || 0,
      category,
      imageUrl,
    },
  });

  res.status(201).json(product);
});

router.get('/products', async (req: AuthRequest, res) => {
  const products = await prisma.product.findMany({
    include: {
      lowStockAlerts: true,
    },
  });

  res.json(products);
});

router.get('/products/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      lowStockAlerts: true,
      inventoryLogs: {
        orderBy: { createdAt: 'desc' },
        take: 10,
      },
    },
  });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  res.json(product);
});

router.put('/products/:id', upload.single('image'), async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { name, description, price, inventory, category } = req.body;

  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  let imageUrl = product.imageUrl;
  if (req.file) {
    // Delete old image if exists
    if (product.imageUrl) {
      const oldPath = path.join(uploadDir, path.basename(product.imageUrl));
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }
    imageUrl = `/uploads/${req.file.filename}`;
  }

  const updatedProduct = await prisma.product.update({
    where: { id },
    data: {
      name: name || product.name,
      description: description !== undefined ? description : product.description,
      price: price ? parseFloat(price) : product.price,
      inventory: inventory !== undefined ? parseInt(inventory) : product.inventory,
      category: category || product.category,
      imageUrl,
    },
  });

  res.json(updatedProduct);
});

router.delete('/products/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;

  const product = await prisma.product.findUnique({ where: { id } });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  // Delete image file
  if (product.imageUrl) {
    const imagePath = path.join(uploadDir, path.basename(product.imageUrl));
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }

  await prisma.product.delete({ where: { id } });

  res.json({ message: 'Product deleted successfully' });
});

// Inventory management
router.post('/inventory/adjust', async (req: AuthRequest, res) => {
  const { productId, quantity, reason } = req.body;

  if (!productId || quantity === undefined || !reason) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  const product = await prisma.product.findUnique({ where: { id: productId } });

  if (!product) {
    return res.status(404).json({ message: 'Product not found' });
  }

  const newInventory = Math.max(0, product.inventory + parseInt(quantity));

  await prisma.product.update({
    where: { id: productId },
    data: { inventory: newInventory },
  });

  const inventoryLog = await prisma.inventoryLog.create({
    data: {
      productId,
      quantity: parseInt(quantity),
      reason,
    },
  });

  // Check for low stock
  if (newInventory < 10) {
    const existingAlert = await prisma.lowStockAlert.findFirst({
      where: { productId, sent: false },
    });

    if (!existingAlert) {
      await prisma.lowStockAlert.create({
        data: {
          productId,
          threshold: 10,
        },
      });
    }
  }

  res.json(inventoryLog);
});

router.get('/inventory/logs', async (req: AuthRequest, res) => {
  const { productId } = req.query;

  const logs = await prisma.inventoryLog.findMany({
    where: productId ? { productId: String(productId) } : {},
    include: { product: true },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  res.json(logs);
});

// Low stock alerts
router.get('/low-stock-alerts', async (req: AuthRequest, res) => {
  const alerts = await prisma.lowStockAlert.findMany({
    include: { product: true },
    orderBy: { createdAt: 'desc' },
  });

  res.json(alerts);
});

router.post('/low-stock-alerts/:id/mark-sent', async (req: AuthRequest, res) => {
  const { id } = req.params;

  const alert = await prisma.lowStockAlert.update({
    where: { id },
    data: {
      sent: true,
      sentAt: new Date(),
    },
  });

  res.json(alert);
});

export default router;
