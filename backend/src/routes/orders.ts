import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest, adminOnly } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get orders for authenticated user or admin can see all
router.get('/', async (req: AuthRequest, res) => {
  const { status, startDate, endDate, limit = '20', offset = '0' } = req.query;
  const isAdmin = req.user?.role === 'ADMIN';

  const where: any = {};

  if (!isAdmin) {
    where.userId = req.user?.id;
  }

  if (status) {
    where.status = String(status).toUpperCase();
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.gte = new Date(String(startDate));
    }
    if (endDate) {
      where.createdAt.lte = new Date(String(endDate));
    }
  }

  const orders = await prisma.order.findMany({
    where,
    include: {
      items: {
        include: {
          product: true,
        },
      },
      statusLogs: {
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      notifications: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: parseInt(String(limit)),
    skip: parseInt(String(offset)),
  });

  const total = await prisma.order.count({ where });

  res.json({
    data: orders,
    pagination: {
      total,
      limit: parseInt(String(limit)),
      offset: parseInt(String(offset)),
    },
  });
});

// Get single order
router.get('/:id', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const isAdmin = req.user?.role === 'ADMIN';

  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      statusLogs: {
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      notifications: true,
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Check authorization
  if (!isAdmin && order.userId !== req.user?.id) {
    return res.status(403).json({ message: 'Access denied' });
  }

  res.json(order);
});

// Create order (customer)
router.post('/', async (req: AuthRequest, res) => {
  const { items, shippingAddress } = req.body;

  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ message: 'Invalid items' });
  }

  const orderNumber = `ORD-${Date.now()}`;
  let totalAmount = 0;

  // Validate and calculate total
  for (const item of items) {
    const product = await prisma.product.findUnique({
      where: { id: item.productId },
    });

    if (!product) {
      return res.status(404).json({ message: `Product ${item.productId} not found` });
    }

    if (product.inventory < item.quantity) {
      return res.status(400).json({
        message: `Insufficient inventory for ${product.name}`,
      });
    }

    totalAmount += product.price * item.quantity;
  }

  const order = await prisma.order.create({
    data: {
      orderNumber,
      userId: req.user!.id,
      totalAmount,
      shippingAddress: shippingAddress || null,
      items: {
        create: items.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      },
      notifications: {
        create: {
          type: 'order_created',
          message: 'Your order has been created',
        },
      },
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      notifications: true,
    },
  });

  res.status(201).json(order);
});

// Admin only: Update order status
router.put('/:id/status', adminOnly, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { status, reason, shipmentDetails } = req.body;

  const validStatuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  if (!status || !validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  const order = await prisma.order.findUnique({
    where: { id },
  });

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  const oldStatus = order.status;

  const updatedOrder = await prisma.order.update({
    where: { id },
    data: {
      status,
      shipmentDetails: shipmentDetails || order.shipmentDetails,
      statusLogs: {
        create: {
          userId: req.user!.id,
          fromStatus: oldStatus,
          toStatus: status,
          reason: reason || null,
        },
      },
      notifications: {
        create: {
          type: 'status_update',
          message: `Your order status has been updated to ${status}`,
        },
      },
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
      statusLogs: {
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      notifications: true,
    },
  });

  res.json(updatedOrder);
});

// Get order status history
router.get('/:id/history', async (req: AuthRequest, res) => {
  const { id } = req.params;
  const isAdmin = req.user?.role === 'ADMIN';

  const order = await prisma.order.findUnique({
    where: { id },
    select: { userId: true },
  });

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  if (!isAdmin && order.userId !== req.user?.id) {
    return res.status(403).json({ message: 'Access denied' });
  }

  const history = await prisma.orderStatusLog.findMany({
    where: { orderId: id },
    include: {
      user: {
        select: { id: true, name: true, email: true },
      },
    },
    orderBy: { createdAt: 'asc' },
  });

  res.json(history);
});

// Admin: Mark shipment details
router.put('/:id/shipment', adminOnly, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { shipmentDetails } = req.body;

  if (!shipmentDetails) {
    return res.status(400).json({ message: 'Shipment details required' });
  }

  const order = await prisma.order.update({
    where: { id },
    data: {
      shipmentDetails,
      notifications: {
        create: {
          type: 'shipment',
          message: `Your order has been shipped. Tracking: ${shipmentDetails}`,
        },
      },
    },
    include: {
      notifications: true,
    },
  });

  res.json(order);
});

export default router;
