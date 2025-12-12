import { Request, Response } from 'express';
import { prisma } from '../utils/db';

export async function getAddresses(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const addresses = await prisma.address.findMany({
      where: { userId: req.user.userId },
      orderBy: { createdAt: 'desc' },
    });

    return res.status(200).json({ addresses });
  } catch (error) {
    console.error('Get addresses error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getAddress(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { id } = req.params;

    const address = await prisma.address.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!address) {
      return res.status(404).json({ error: 'Address not found' });
    }

    return res.status(200).json({ address });
  } catch (error) {
    console.error('Get address error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createAddress(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { label, street, city, state, zipCode, country, isDefault } = req.body;

    if (!label || !street || !city || !state || !zipCode || !country) {
      return res.status(400).json({ error: 'All address fields are required' });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.userId },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId: req.user.userId,
        label,
        street,
        city,
        state,
        zipCode,
        country,
        isDefault: isDefault || false,
      },
    });

    return res.status(201).json({
      message: 'Address created successfully',
      address,
    });
  } catch (error) {
    console.error('Create address error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateAddress(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { id } = req.params;
    const { label, street, city, state, zipCode, country, isDefault } = req.body;

    const existingAddress = await prisma.address.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!existingAddress) {
      return res.status(404).json({ error: 'Address not found' });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: {
          userId: req.user.userId,
          id: { not: id },
        },
        data: { isDefault: false },
      });
    }

    const updateData: any = {};
    if (label !== undefined) updateData.label = label;
    if (street !== undefined) updateData.street = street;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (zipCode !== undefined) updateData.zipCode = zipCode;
    if (country !== undefined) updateData.country = country;
    if (isDefault !== undefined) updateData.isDefault = isDefault;

    const address = await prisma.address.update({
      where: { id },
      data: updateData,
    });

    return res.status(200).json({
      message: 'Address updated successfully',
      address,
    });
  } catch (error) {
    console.error('Update address error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteAddress(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { id } = req.params;

    const address = await prisma.address.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!address) {
      return res.status(404).json({ error: 'Address not found' });
    }

    await prisma.address.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Address deleted successfully' });
  } catch (error) {
    console.error('Delete address error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
