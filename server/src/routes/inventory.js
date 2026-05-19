import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, asyncHandler } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 库存变动流水
router.get('/logs', asyncHandler(async (req, res) => {
  const { page = 1, pageSize = 50, productId } = req.query;
  const where = productId ? { productId: Number(productId) } : {};
  const [total, logs] = await Promise.all([
    prisma.inventoryLog.count({ where }),
    prisma.inventoryLog.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
      include: { product: { select: { name: true, code: true } } },
    }),
  ]);
  res.json({ logs, total, page: Number(page), pageSize: Number(pageSize) });
}));

// 库存预警（库存 <= 0 的商品）
router.get('/alerts', asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({
    where: { stock: { lte: 0 } },
    orderBy: { stock: 'asc' },
  });
  res.json(products);
}));

export default router;
