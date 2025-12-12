import { Request, Response } from 'express';
import { prisma } from '../utils/db';

export async function getWishlist(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const wishlistItems = await prisma.wishlistItem.findMany({
      where: { userId: req.user.userId },
      orderBy: { addedAt: 'desc' },
    });

    return res.status(200).json({ wishlistItems });
  } catch (error) {
    console.error('Get wishlist error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function addToWishlist(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { productId, productName, productImage, price } = req.body;

    if (!productId || !productName || price === undefined) {
      return res.status(400).json({ error: 'Product ID, name, and price are required' });
    }

    const existingItem = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.userId,
          productId,
        },
      },
    });

    if (existingItem) {
      return res.status(409).json({ error: 'Product already in wishlist' });
    }

    const wishlistItem = await prisma.wishlistItem.create({
      data: {
        userId: req.user.userId,
        productId,
        productName,
        productImage,
        price,
      },
    });

    return res.status(201).json({
      message: 'Added to wishlist successfully',
      wishlistItem,
    });
  } catch (error) {
    console.error('Add to wishlist error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}

export async function removeFromWishlist(req: Request, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const { id } = req.params;

    const wishlistItem = await prisma.wishlistItem.findFirst({
      where: {
        id,
        userId: req.user.userId,
      },
    });

    if (!wishlistItem) {
      return res.status(404).json({ error: 'Wishlist item not found' });
    }

    await prisma.wishlistItem.delete({
      where: { id },
    });

    return res.status(200).json({ message: 'Removed from wishlist successfully' });
  } catch (error) {
    console.error('Remove from wishlist error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
