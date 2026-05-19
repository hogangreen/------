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
    prisma.saleOrder.count(),
    prisma.saleOrder.findMany({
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
  const order = await prisma.saleOrder.findUnique({
    where: { id: Number(req.params.id) },
    include: { items: { include: { product: true } } },
  });
  if (!order) return res.status(404).json({ error: '销售单不存在' });
  res.json(order);
}));

// 创建销售单（事务：扣库存 + 记录流水）
router.post('/', asyncHandler(async (req, res) => {
  const { paymentMethod, date, remark, items } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ error: '请添加销售商品' });
  if (items.some(item => !item.quantity || item.quantity <= 0)) return res.status(400).json({ error: '商品数量必须大于 0' });
  const validMethods = ['CASH', 'WECHAT', 'ALIPAY'];
  if (!validMethods.includes(paymentMethod)) return res.status(400).json({ error: '无效的收款方式' });

  const order = await prisma.$transaction(async (tx) => {
    let totalAmount = 0;
    const itemData = [];

    for (const item of items) {
      const product = await tx.product.findUnique({ where: { id: item.productId } });
      if (!product) throw new Error(`商品 ID ${item.productId} 不存在`);
      if (product.stock < item.quantity) throw new Error(`${product.name} 库存不足 (剩余 ${product.stock})`);

      const subtotal = Number(item.unitPrice || product.retailPrice) * item.quantity;
      totalAmount += subtotal;

      itemData.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice || product.retailPrice,
      });
    }

    const order = await tx.saleOrder.create({
      data: {
        totalAmount,
        paymentMethod,
        date: date ? new Date(date) : new Date(),
        remark,
        items: { create: itemData },
      },
    });

    for (const item of items) {
      const product = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
      await tx.inventoryLog.create({
        data: {
          productId: item.productId,
          change: -item.quantity,
          stockAfter: product.stock,
          type: 'SALE',
          referenceId: order.id,
        },
      });
    }

    return order;
  });

  res.status(201).json(order);
}));

// 删除销售单（恢复库存）
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const order = await prisma.saleOrder.findUnique({ where: { id }, include: { items: true } });
  if (!order) return res.status(404).json({ error: '销售单不存在' });

  await prisma.$transaction(async (tx) => {
    await tx.saleItem.deleteMany({ where: { saleOrderId: id } });
    await tx.saleOrder.delete({ where: { id } });

    for (const item of order.items) {
      const product = await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
      await tx.inventoryLog.create({
        data: {
          productId: item.productId,
          change: item.quantity,
          stockAfter: product.stock,
          type: 'ADJUSTMENT',
          referenceId: id,
        },
      });
    }
  });

  res.json({ message: '已删除并恢复库存' });
}));

export default router;
