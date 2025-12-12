import { Router } from 'express';
import prisma from '../utils/prisma';
import { requireAuth, AuthRequest } from '../middleware/auth.middleware';

const router = Router();

router.use(requireAuth);

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.userId },
      orderBy: { isDefault: 'desc' },
    });
    
    res.json({ addresses });
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const {
      name,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      country,
      isDefault,
    } = req.body;
    
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.userId },
        data: { isDefault: false },
      });
    }
    
    const address = await prisma.address.create({
      data: {
        userId: req.userId!,
        name,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        zipCode,
        country: country || 'India',
        isDefault: isDefault || false,
      },
    });
    
    res.status(201).json({ address });
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const {
      name,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      zipCode,
      country,
      isDefault,
    } = req.body;
    
    const existingAddress = await prisma.address.findUnique({
      where: { id },
    });
    
    if (!existingAddress || existingAddress.userId !== req.userId) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.userId },
        data: { isDefault: false },
      });
    }
    
    const address = await prisma.address.update({
      where: { id },
      data: {
        name,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        zipCode,
        country,
        isDefault,
      },
    });
    
    res.json({ address });
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    
    const address = await prisma.address.findUnique({
      where: { id },
    });
    
    if (!address || address.userId !== req.userId) {
      return res.status(404).json({ error: 'Address not found' });
    }
    
    await prisma.address.delete({
      where: { id },
    });
    
    res.json({ message: 'Address deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
