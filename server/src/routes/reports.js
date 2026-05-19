import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, asyncHandler } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 日销售报表
router.get('/sales/daily', asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const start = startDate ? new Date(startDate) : new Date(new Date().setHours(0, 0, 0, 0));
  const end = endDate ? new Date(endDate + 'T23:59:59') : new Date(new Date().setHours(23, 59, 59, 999));

  const sales = await prisma.saleOrder.findMany({
    where: { date: { gte: start, lte: end } },
    include: { items: { include: { product: { select: { name: true, code: true } } } } },
    orderBy: { date: 'desc' },
  });

  const summary = {
    totalSales: sales.length,
    totalRevenue: sales.reduce((sum, s) => sum + Number(s.totalAmount), 0),
    byPayment: {
      CASH: sales.filter(s => s.paymentMethod === 'CASH').reduce((sum, s) => sum + Number(s.totalAmount), 0),
      WECHAT: sales.filter(s => s.paymentMethod === 'WECHAT').reduce((sum, s) => sum + Number(s.totalAmount), 0),
      ALIPAY: sales.filter(s => s.paymentMethod === 'ALIPAY').reduce((sum, s) => sum + Number(s.totalAmount), 0),
    },
  };

  res.json({ sales, summary });
}));

// 月销售报表
router.get('/sales/monthly', asyncHandler(async (req, res) => {
  const year = Number(req.query.year) || new Date().getFullYear();
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59, 999);

  const sales = await prisma.saleOrder.findMany({
    where: { date: { gte: start, lte: end } },
    orderBy: { date: 'asc' },
  });

  const monthly = Array.from({ length: 12 }, (_, i) => {
    const monthSales = sales.filter(s => new Date(s.date).getMonth() === i);
    return {
      month: i + 1,
      count: monthSales.length,
      revenue: monthSales.reduce((sum, s) => sum + Number(s.totalAmount), 0),
    };
  });

  res.json({ year, monthly, totalRevenue: monthly.reduce((sum, m) => sum + m.revenue, 0) });
}));

// 利润统计
router.get('/profit', asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const start = startDate ? new Date(startDate) : new Date(new Date().setHours(0, 0, 0, 0));
  const end = endDate ? new Date(endDate + 'T23:59:59') : new Date(new Date().setHours(23, 59, 59, 999));

  const sales = await prisma.saleOrder.findMany({
    where: { date: { gte: start, lte: end } },
    include: { items: { include: { product: { select: { costPrice: true, name: true } } } } },
  });

  let totalRevenue = 0;
  let totalCost = 0;

  for (const sale of sales) {
    totalRevenue += Number(sale.totalAmount);
    for (const item of sale.items) {
      totalCost += Number(item.product.costPrice) * item.quantity;
    }
  }

  res.json({
    startDate: start.toISOString(),
    endDate: end.toISOString(),
    totalRevenue,
    totalCost,
    grossProfit: totalRevenue - totalCost,
    margin: totalRevenue > 0 ? ((totalRevenue - totalCost) / totalRevenue * 100).toFixed(1) : 0,
  });
}));

export default router;
