import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, asyncHandler } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 列表（分页+搜索）
router.get('/', asyncHandler(async (req, res) => {
  const { page = 1, pageSize = 20, search = '' } = req.query;
  const where = search
    ? { OR: [{ code: { contains: search } }, { name: { contains: search } }] }
    : {};
  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      skip: (Number(page) - 1) * Number(pageSize),
      take: Number(pageSize),
      orderBy: { createdAt: 'desc' },
    }),
  ]);
  res.json({ products, total, page: Number(page), pageSize: Number(pageSize) });
}));

// 详情
router.get('/:id', asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });
  if (!product) return res.status(404).json({ error: '商品不存在' });
  res.json(product);
}));

// 新增
router.post('/', asyncHandler(async (req, res) => {
  const { code, name, brand, category, costPrice, retailPrice, alertStock } = req.body;
  if (!code || !name || costPrice == null || retailPrice == null) {
    return res.status(400).json({ error: '款号、名称、进货价、零售价为必填项' });
  }
  const exists = await prisma.product.findUnique({ where: { code } });
  if (exists) return res.status(409).json({ error: '款号已存在' });

  const product = await prisma.product.create({
    data: { code, name, brand: brand || '', category: category || '', costPrice, retailPrice, alertStock: alertStock || 5 },
  });
  res.status(201).json(product);
}));

// 编辑
router.put('/:id', asyncHandler(async (req, res) => {
  const { code, name, brand, category, costPrice, retailPrice, alertStock } = req.body;
  const id = Number(req.params.id);

  const existing = await prisma.product.findUnique({ where: { id } });
  if (!existing) return res.status(404).json({ error: '商品不存在' });

  if (code && code !== existing.code) {
    const dup = await prisma.product.findUnique({ where: { code } });
    if (dup) return res.status(409).json({ error: '款号已被使用' });
  }

  const product = await prisma.product.update({
    where: { id },
    data: { code, name, brand, category, costPrice, retailPrice, alertStock },
  });
  res.json(product);
}));

// 删除
router.delete('/:id', asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return res.status(404).json({ error: '商品不存在' });
  if (product.stock > 0) return res.status(400).json({ error: '商品尚有库存，不能删除' });

  await prisma.product.delete({ where: { id } });
  res.json({ message: '删除成功' });
}));

export default router;
