import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = Router();
const prisma = new PrismaClient();

// Get tracking info for a specific order (requires order ID or tracking token)
router.get('/:orderId', authenticate, async (req: AuthRequest, res) => {
  const { orderId } = req.params;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: {
        include: {
          product: {
            select: { id: true, name: true, imageUrl: true, price: true },
          },
        },
      },
      statusLogs: {
        orderBy: { createdAt: 'asc' },
      },
      notifications: {
        orderBy: { createdAt: 'desc' },
      },
      user: {
        select: { id: true, name: true, email: true },
      },
    },
  });

  if (!order) {
    return res.status(404).json({ message: 'Order not found' });
  }

  // Verify ownership
  if (order.userId !== req.user?.id && req.user?.role !== 'ADMIN') {
    return res.status(403).json({ message: 'Access denied' });
  }

  // Mark notifications as read
  await prisma.orderNotification.updateMany({
    where: { orderId },
    data: { read: true },
  });

  res.json(order);
});

// Get tracking summary for customer's order history
router.get('/customer/summary', authenticate, async (req: AuthRequest, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.id },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      totalAmount: true,
      createdAt: true,
      shippingAddress: true,
      _count: {
        select: {
          items: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(orders);
});

// Get unread notifications for customer
router.get('/notifications/unread', authenticate, async (req: AuthRequest, res) => {
  const notifications = await prisma.orderNotification.findMany({
    where: {
      order: {
        userId: req.user!.id,
      },
      read: false,
    },
    include: {
      order: {
        select: {
          id: true,
          orderNumber: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  res.json(notifications);
});

export default router;
