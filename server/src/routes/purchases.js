import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, asyncHandler } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 列表
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, pageSize = 20 } = req.query;
  const [total, orders] = await Promise.all([
    prisma.purchaseOrder.count(),
    prisma.purchaseOrder.findMany({
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { items: true } } },
    }),
  ]);
  res.json({ orders, total, page: Number(page), pageSize: Number(pageSize) });
}));

// 详情
router.get('/:id', asyncHandler(async (req, res) => {
  const order = await prisma.purchaseOrder.findUnique({
    where: { id: Number(req.params.id) },
    include: { items: { include: { product: true } } },
  });
  if (!order) return res.status(404).json({ error: '进货单不存在' });
  res.json(order);
}));

// 创建（事务：创建单据 + 更新库存 + 记录流水）
router.post('/', asyncHandler(async (req, res) => {
  const { supplier, date, remark, items } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ error: '请添加进货商品' });
  if (items.some(item => !item.quantity || item.quantity <= 0)) return res.status(400).json({ error: '商品数量必须大于 0' });

  const order = await prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    const itemData = [];

    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw new Error(`商品 ID ${item.productId} 不存在`);

      const subtotal = Number(item.unitPrice) * item.quantity;
      totalAmount += subtotal;

      itemData.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      });
    }

    const order = await tx.purchaseOrder.create({
      data: {
        supplier: supplier || '',
        totalAmount,
        date: date ? new Date(date) : new Date(),
        remark,
        items: { create: itemData },
      },
    });

    for (const item of items) {
      const product = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
      await tx.inventoryLog.create({
        data: {
          productId: item.productId,
          change: item.quantity,
          stockAfter: product.stock,
          type: 'PURCHASE',
          referenceId: order.id,
        },
      });
    }

    return order;
  });

  res.status(201).json(order);
}));

export default router;
