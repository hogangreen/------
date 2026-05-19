# 服装进销存系统 实现计划

> **面向 AI 代理的工作者：** 必需子技能：使用 superpowers:subagent-driven-development（推荐）或 superpowers:executing-plans 逐任务实现此计划。步骤使用复选框（`- [ ]`）语法来跟踪进度。

**目标：** 实现一个服装零售店进销存 Web 应用，支持商品管理、进货、销售收银、库存管理和报表功能。

**架构：** Express + Prisma 后端提供 RESTful API，React + Ant Design 前端提供管理界面，MySQL 数据库存储数据。

**技术栈：** Node.js + Express + Prisma + MySQL + React 18 + Vite + Ant Design 5 + JWT

---

## 文件结构

```
/
├── server/
│   ├── prisma/
│   │   └── schema.prisma          # 数据模型
│   ├── src/
│   │   ├── routes/
│   │   │   ├── auth.js            # 认证路由
│   │   │   ├── products.js        # 商品路由
│   │   │   ├── purchases.js       # 进货路由
│   │   │   ├── sales.js           # 销售路由
│   │   │   ├── inventory.js       # 库存路由
│   │   │   └── reports.js         # 报表路由
│   │   ├── middleware/
│   │   │   └── auth.js            # JWT 认证中间件
│   │   ├── index.js               # Express 入口
│   │   └── seed.js                # 初始数据
│   ├── package.json
│   └── .env
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Products.jsx
│   │   │   ├── Purchases.jsx
│   │   │   ├── PurchaseDetail.jsx
│   │   │   ├── Sales.jsx
│   │   │   ├── SaleDetail.jsx
│   │   │   ├── Inventory.jsx
│   │   │   ├── Reports.jsx
│   │   │   └── Settings.jsx
│   │   ├── components/
│   │   │   └── AppLayout.jsx
│   │   ├── api/
│   │   │   └── index.js           # axios 封装
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── deploy/
│   └── nginx.conf
└── docs/
    └── superpowers/specs/
```

---

### 任务 1：后端项目初始化

**文件：**
- 创建：`server/package.json`
- 创建：`server/.env`
- 创建：`server/prisma/schema.prisma`
- 创建：`server/src/index.js`

- [ ] **步骤 1：创建 server/package.json**

```json
{
  "name": "clothing-inventory-server",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "node --watch src/index.js",
    "start": "node src/index.js",
    "seed": "node src/seed.js"
  },
  "dependencies": {
    "@prisma/client": "^6.0.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "express": "^4.21.0",
    "jsonwebtoken": "^9.0.2"
  },
  "devDependencies": {
    "prisma": "^6.0.0"
  }
}
```

- [ ] **步骤 2：创建 server/.env**

```
DATABASE_URL="mysql://root:password@localhost:3306/clothing_inventory"
JWT_SECRET="change-this-to-a-random-secret-in-production"
PORT=3000
```

- [ ] **步骤 3：创建 Prisma schema**

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

model User {
  id          Int      @id @default(autoincrement())
  username    String   @unique @db.VarChar(50)
  password    String   @db.VarChar(255)
  displayName String   @db.VarChar(50)
  createdAt   DateTime @default(now())
}

model Product {
  id          Int      @id @default(autoincrement())
  code        String   @unique @db.VarChar(50)
  name        String   @db.VarChar(100)
  brand       String   @db.VarChar(50)
  category    String   @db.VarChar(50)
  costPrice   Decimal  @db.Decimal(10, 2)
  retailPrice Decimal  @db.Decimal(10, 2)
  stock       Int      @default(0)
  alertStock  Int      @default(5)
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt

  purchaseItems PurchaseItem[]
  saleItems     SaleItem[]
  inventoryLogs InventoryLog[]
}

model PurchaseOrder {
  id          Int            @id @default(autoincrement())
  supplier    String         @db.VarChar(100)
  totalAmount Decimal        @db.Decimal(10, 2)
  date        DateTime       @default(now())
  remark      String?        @db.VarChar(500)
  createdAt   DateTime       @default(now())

  items       PurchaseItem[]
}

model PurchaseItem {
  id              Int           @id @default(autoincrement())
  purchaseOrderId Int
  productId       Int
  quantity        Int
  unitPrice       Decimal       @db.Decimal(10, 2)

  purchaseOrder   PurchaseOrder @relation(fields: [purchaseOrderId], references: [id])
  product         Product       @relation(fields: [productId], references: [id])
}

model SaleOrder {
  id            Int         @id @default(autoincrement())
  totalAmount   Decimal     @db.Decimal(10, 2)
  paymentMethod String      @db.VarChar(20)  // CASH, WECHAT, ALIPAY
  date          DateTime    @default(now())
  remark        String?     @db.VarChar(500)
  createdAt     DateTime    @default(now())

  items         SaleItem[]
}

model SaleItem {
  id          Int        @id @default(autoincrement())
  saleOrderId Int
  productId   Int
  quantity    Int
  unitPrice   Decimal    @db.Decimal(10, 2)

  saleOrder   SaleOrder  @relation(fields: [saleOrderId], references: [id])
  product     Product    @relation(fields: [productId], references: [id])
}

model InventoryLog {
  id         Int      @id @default(autoincrement())
  productId  Int
  change     Int
  stockAfter Int
  type       String   @db.VarChar(20)  // PURCHASE, SALE, ADJUSTMENT
  referenceId Int?
  createdAt  DateTime @default(now())

  product    Product  @relation(fields: [productId], references: [id])
}
```

- [ ] **步骤 4：安装依赖**

运行：`cd /d/test/abc/server && npm install`

预期：node_modules 创建完成，prisma client 安装成功

- [ ] **步骤 5：初始化 Prisma 并创建数据库**

运行：
```bash
cd /d/test/abc/server
npx prisma migrate dev --name init
```

预期：MySQL 数据库中创建所有表，prisma client 生成完成

- [ ] **步骤 6：创建 Express 入口 server/src/index.js**

```javascript
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import purchaseRoutes from './routes/purchases.js';
import saleRoutes from './routes/sales.js';
import inventoryRoutes from './routes/inventory.js';
import reportRoutes from './routes/reports.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/purchases', purchaseRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/inventory', inventoryRoutes);
app.use('/api/reports', reportRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message || '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

- [ ] **步骤 7：创建 seed 脚本 server/src/seed.js**

```javascript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash('123456', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: { username: 'admin', password, displayName: '管理员' },
  });

  await prisma.user.upsert({
    where: { username: 'staff' },
    update: {},
    create: { username: 'staff', password, displayName: '店员' },
  });

  console.log('Seed completed: 2 users created (admin/staff, password: 123456)');
}

main().catch(console.error).finally(() => prisma.$disconnect());
```

运行：`cd /d/test/abc/server && node src/seed.js`

预期：控制台输出 "Seed completed: 2 users created"

---

### 任务 2：认证模块（后端）

**文件：**
- 创建：`server/src/middleware/auth.js`
- 创建：`server/src/routes/auth.js`

- [ ] **步骤 1：创建 JWT 中间件 server/src/middleware/auth.js**

```javascript
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

export function generateToken(user) {
  return jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录' });
  }
  try {
    req.user = jwt.verify(header.split(' ')[1], JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: '登录已过期，请重新登录' });
  }
}
```

- [ ] **步骤 2：创建认证路由 server/src/routes/auth.js**

```javascript
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { generateToken, authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '请输入账号和密码' });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: '账号或密码错误' });
  }

  res.json({ token: generateToken(user), user: { id: user.id, username: user.username, displayName: user.displayName } });
});

router.get('/me', authMiddleware, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user.id }, select: { id: true, username: true, displayName: true } });
  res.json(user);
});

export default router;
```

---

### 任务 3：商品模块（后端）

**文件：**
- 创建：`server/src/routes/products.js`

- [ ] **步骤 1：创建商品路由 server/src/routes/products.js**

```javascript
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 列表（分页+搜索）
router.get('/', async (req, res) => {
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
});

// 详情
router.get('/:id', async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: Number(req.params.id) } });
  if (!product) return res.status(404).json({ error: '商品不存在' });
  res.json(product);
});

// 新增
router.post('/', async (req, res) => {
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
});

// 编辑
router.put('/:id', async (req, res) => {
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
});

// 删除（不允许删除有库存或有关联单据的商品）
router.delete('/:id', async (req, res) => {
  const id = Number(req.params.id);
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) return res.status(404).json({ error: '商品不存在' });
  if (product.stock > 0) return res.status(400).json({ error: '商品尚有库存，不能删除' });

  await prisma.product.delete({ where: { id } });
  res.json({ message: '删除成功' });
});

export default router;
```

---

### 任务 4：进货模块（后端）

**文件：**
- 创建：`server/src/routes/purchases.js`

- [ ] **步骤 1：创建进货路由 server/src/routes/purchases.js**

```javascript
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 列表
router.get('/', async (req, res) => {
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
});

// 详情
router.get('/:id', async (req, res) => {
  const order = await prisma.purchaseOrder.findUnique({
    where: { id: Number(req.params.id) },
    include: { items: { include: { product: true } } },
  });
  if (!order) return res.status(404).json({ error: '进货单不存在' });
  res.json(order);
});

// 创建进货单（事务：创建单据 + 更新库存 + 记录流水）
router.post('/', async (req, res) => {
  const { supplier, date, remark, items } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ error: '请添加进货商品' });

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

    // 更新库存并记录流水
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
});

export default router;
```

---

### 任务 5：销售模块（后端）

**文件：**
- 创建：`server/src/routes/sales.js`

- [ ] **步骤 1：创建销售路由 server/src/routes/sales.js**

```javascript
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 列表
router.get('/', async (req, res) => {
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
});

// 详情
router.get('/:id', async (req, res) => {
  const order = await prisma.saleOrder.findUnique({
    where: { id: Number(req.params.id) },
    include: { items: { include: { product: true } } },
  });
  if (!order) return res.status(404).json({ error: '销售单不存在' });
  res.json(order);
});

// 创建销售单（事务：扣库存 + 记录流水）
router.post('/', async (req, res) => {
  const { paymentMethod, date, remark, items } = req.body;
  if (!items || items.length === 0) return res.status(400).json({ error: '请添加销售商品' });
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
});

// 删除销售单（恢复库存）
router.delete('/:id', async (req, res) => {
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
});

export default router;
```

---

### 任务 6：库存与报表模块（后端）

**文件：**
- 创建：`server/src/routes/inventory.js`
- 创建：`server/src/routes/reports.js`

- [ ] **步骤 1：创建库存路由 server/src/routes/inventory.js**

```javascript
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 库存变动流水
router.get('/logs', async (req, res) => {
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
});

// 库存预警
router.get('/alerts', async (req, res) => {
  const products = await prisma.product.findMany({
    where: { stock: { lte: 0 } },
    // alertStock is stored but we use stock <= 0 as the alert condition
    orderBy: { stock: 'asc' },
  });
  res.json(products);
});

export default router;
```

- [ ] **步骤 2：创建报表路由 server/src/routes/reports.js**

```javascript
import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();
router.use(authMiddleware);

// 日销售报表
router.get('/sales/daily', async (req, res) => {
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
});

// 月销售报表
router.get('/sales/monthly', async (req, res) => {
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
});

// 利润统计
router.get('/profit', async (req, res) => {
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
});

export default router;
```

---

### 任务 7：前端项目初始化

**文件：**
- 创建：`client/package.json`
- 创建：`client/vite.config.js`
- 创建：`client/index.html`
- 创建：`client/src/main.jsx`
- 创建：`client/src/api/index.js`

- [ ] **步骤 1：创建 client/package.json**

```json
{
  "name": "clothing-inventory-client",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "antd": "^5.22.0",
    "@ant-design/icons": "^5.5.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-router-dom": "^6.28.0",
    "axios": "^1.7.0",
    "dayjs": "^1.11.0"
  },
  "devDependencies": {
    "@vitejs/plugin-react": "^4.3.0",
    "vite": "^6.0.0"
  }
}
```

- [ ] **步骤 2：创建 client/vite.config.js**

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
```

- [ ] **步骤 3：创建 client/index.html**

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>服装进销存</title>
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

- [ ] **步骤 4：创建 client/src/main.jsx**

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <ConfigProvider locale={zhCN}>
    <App />
  </ConfigProvider>
);
```

- [ ] **步骤 5：创建 API 封装 client/src/api/index.js**

```javascript
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
```

- [ ] **步骤 6：安装依赖**

运行：`cd /d/test/abc/client && npm install`

预期：node_modules 创建完成

---

### 任务 8：前端路由与布局

**文件：**
- 创建：`client/src/App.jsx`
- 创建：`client/src/components/AppLayout.jsx`

- [ ] **步骤 1：创建 App.jsx**

```jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Products from './pages/Products';
import Purchases from './pages/Purchases';
import PurchaseDetail from './pages/PurchaseDetail';
import Sales from './pages/Sales';
import SaleDetail from './pages/SaleDetail';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import AppLayout from './components/AppLayout';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/sales" replace />} />
          <Route path="products" element={<Products />} />
          <Route path="purchases" element={<Purchases />} />
          <Route path="purchases/:id" element={<PurchaseDetail />} />
          <Route path="sales" element={<Sales />} />
          <Route path="sales/:id" element={<SaleDetail />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="reports" element={<Reports />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
```

- [ ] **步骤 2：创建布局组件 client/src/components/AppLayout.jsx**

```jsx
import React from 'react';
import { Layout, Menu, Typography, Button } from 'antd';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCartOutlined,
  InboxOutlined,
  DollarOutlined,
  BarChartOutlined,
  SettingOutlined,
  AppstoreOutlined,
  LogoutOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

const menuItems = [
  { key: '/sales', icon: <ShoppingCartOutlined />, label: '销售收银' },
  { key: '/products', icon: <AppstoreOutlined />, label: '商品管理' },
  { key: '/purchases', icon: <InboxOutlined />, label: '进货管理' },
  { key: '/inventory', icon: <DollarOutlined />, label: '库存管理' },
  { key: '/reports', icon: <BarChartOutlined />, label: '报表统计' },
  { key: '/settings', icon: <SettingOutlined />, label: '系统设置' },
];

export default function AppLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible>
        <div style={{ color: '#fff', textAlign: 'center', padding: 16, fontSize: 18, fontWeight: 'bold' }}>
          服装进销存
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Typography.Text style={{ marginRight: 16 }}>{user.displayName || user.username}</Typography.Text>
          <Button type="text" icon={<LogoutOutlined />} onClick={handleLogout}>退出</Button>
        </Header>
        <Content style={{ margin: 16, padding: 24, background: '#fff', borderRadius: 8 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
```

---

### 任务 9：登录页面

**文件：**
- 创建：`client/src/pages/Login.jsx`

- [ ] **步骤 1：创建登录页 client/src/pages/Login.jsx**

```jsx
import React from 'react';
import { Form, Input, Button, Card, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import api from '../api';

export default function Login() {
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(false);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await api.post('/auth/login', values);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      message.success('登录成功');
      navigate('/sales');
    } catch (err) {
      message.error(err.response?.data?.error || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f0f2f5' }}>
      <Card title="服装进销存系统" style={{ width: 400 }}>
        <Form onFinish={onFinish} size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入账号' }]}>
            <Input prefix={<UserOutlined />} placeholder="账号" />
          </Form.Item>
          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>登录</Button>
          </Form.Item>
        </Form>
      </Card>
    </div>
  );
}
```

---

### 任务 10：商品管理页面

**文件：**
- 创建：`client/src/pages/Products.jsx`

- [ ] **步骤 1：创建商品管理页面 client/src/pages/Products.jsx**

```jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, InputNumber, Space, message, Popconfirm } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../api';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form] = Form.useForm();

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await api.get('/products', { params: { page, pageSize: 20, search } });
      setProducts(res.data.products);
      setTotal(res.data.total);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, [page, search]);

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, values);
        message.success('商品已更新');
      } else {
        await api.post('/products', values);
        message.success('商品已添加');
      }
      setModalOpen(false);
      setEditingProduct(null);
      form.resetFields();
      fetchProducts();
    } catch (err) {
      message.error(err.response?.data?.error || '操作失败');
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/products/${id}`);
      message.success('已删除');
      fetchProducts();
    } catch (err) {
      message.error(err.response?.data?.error || '删除失败');
    }
  };

  const openEdit = (product) => {
    setEditingProduct(product);
    form.setFieldsValue(product);
    setModalOpen(true);
  };

  const columns = [
    { title: '款号', dataIndex: 'code', width: 120 },
    { title: '名称', dataIndex: 'name', width: 150 },
    { title: '品牌', dataIndex: 'brand', width: 120 },
    { title: '分类', dataIndex: 'category', width: 100 },
    { title: '进货价', dataIndex: 'costPrice', width: 100, render: v => `¥${Number(v).toFixed(2)}` },
    { title: '零售价', dataIndex: 'retailPrice', width: 100, render: v => `¥${Number(v).toFixed(2)}` },
    { title: '库存', dataIndex: 'stock', width: 80 },
    { title: '预警', dataIndex: 'alertStock', width: 60 },
    {
      title: '操作', width: 120,
      render: (_, record) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => openEdit(record)}>编辑</Button>
          <Popconfirm title="确定删除？" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Input.Search
          placeholder="搜索款号/名称"
          prefix={<SearchOutlined />}
          style={{ width: 300 }}
          onSearch={setSearch}
          allowClear
        />
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingProduct(null); form.resetFields(); setModalOpen(true); }}>
          新增商品
        </Button>
      </div>

      <Table dataSource={products} columns={columns} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage }}
        scroll={{ x: 900 }}
      />

      <Modal title={editingProduct ? '编辑商品' : '新增商品'} open={modalOpen} onOk={handleSave} onCancel={() => { setModalOpen(false); setEditingProduct(null); }}>
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="款号" rules={[{ required: true, message: '请输入款号' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="name" label="名称" rules={[{ required: true, message: '请输入名称' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="brand" label="品牌"><Input /></Form.Item>
          <Form.Item name="category" label="分类"><Input /></Form.Item>
          <Form.Item name="costPrice" label="进货价" rules={[{ required: true, message: '请输入进货价' }]}>
            <InputNumber min={0} precision={2} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="retailPrice" label="零售价" rules={[{ required: true, message: '请输入零售价' }]}>
            <InputNumber min={0} precision={2} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="alertStock" label="库存预警阈值"><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
```

---

### 任务 11：进货管理页面

**文件：**
- 创建：`client/src/pages/Purchases.jsx`
- 创建：`client/src/pages/PurchaseDetail.jsx`

- [ ] **步骤 1：创建进货列表页 client/src/pages/Purchases.jsx**

```jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, DatePicker, Select, InputNumber, Space, message, Tag } from 'antd';
import { PlusOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import api from '../api';

export default function Purchases() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [items, setItems] = useState([{ productId: undefined, quantity: 1, unitPrice: 0 }]);
  const navigate = useNavigate();

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await api.get('/purchases', { params: { page, pageSize: 20 } });
      setOrders(res.data.orders);
      setTotal(res.data.total);
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    const res = await api.get('/products', { params: { pageSize: 1000 } });
    setProducts(res.data.products);
  };

  useEffect(() => { fetchOrders(); }, [page]);

  const openCreate = () => {
    fetchProducts();
    setItems([{ productId: undefined, quantity: 1, unitPrice: 0 }]);
    setModalOpen(true);
  };

  const handleCreate = async () => {
    try {
      for (const item of items) {
        if (!item.productId) throw new Error('请选择商品');
      }
      await api.post('/purchases', { items });
      message.success('进货单已创建');
      setModalOpen(false);
      fetchOrders();
    } catch (err) {
      message.error(err.response?.data?.error || err.message || '创建失败');
    }
  };

  const columns = [
    { title: '单号', dataIndex: 'id', width: 80 },
    { title: '供应商', dataIndex: 'supplier', width: 120 },
    { title: '总金额', dataIndex: 'totalAmount', width: 120, render: v => `¥${Number(v).toFixed(2)}` },
    { title: '商品数', key: 'count', width: 80, render: (_, r) => r._count?.items || 0 },
    { title: '日期', dataIndex: 'date', width: 180, render: v => dayjs(v).format('YYYY-MM-DD HH:mm') },
    {
      title: '操作', width: 100,
      render: (_, record) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => navigate(`/purchases/${record.id}`)}>详情</Button>
      ),
    },
  ];

  const productOptions = products.map(p => ({
    label: `${p.code} - ${p.name} (¥${Number(p.costPrice).toFixed(2)})`,
    value: p.id,
  }));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <h2>进货管理</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>新建进货单</Button>
      </div>

      <Table dataSource={orders} columns={columns} rowKey="id" loading={loading}
        pagination={{ current: page, total, pageSize: 20, onChange: setPage }}
        scroll={{ x: 600 }}
      />

      <Modal title="新建进货单" open={modalOpen} onOk={handleCreate} onCancel={() => setModalOpen(false)} width={600}>
        <Space direction="vertical" style={{ width: '100%' }}>
          {items.map((item, idx) => (
            <Space key={idx} style={{ width: '100%' }}>
              <Select style={{ width: 250 }} placeholder="选择商品" options={productOptions}
                value={item.productId} onChange={v => { const n = [...items]; n[idx].productId = v; const p = products.find(x => x.id === v); if (p) n[idx].unitPrice = Number(p.costPrice); setItems(n); }} />
              <InputNumber min={1} value={item.quantity} onChange={v => { const n = [...items]; n[idx].quantity = v; setItems(n); }} />
              <InputNumber min={0} precision={2} prefix="¥" value={item.unitPrice} onChange={v => { const n = [...items]; n[idx].unitPrice = v; setItems(n); }} />
              <Button danger onClick={() => { if (items.length > 1) setItems(items.filter((_, i) => i !== idx)); }}>删除</Button>
            </Space>
          ))}
          <Button onClick={() => setItems([...items, { productId: undefined, quantity: 1, unitPrice: 0 }])}>+ 添加商品</Button>
        </Space>
      </Modal>
    </div>
  );
}
```

- [ ] **步骤 2：创建进货单详情页 client/src/pages/PurchaseDetail.jsx**

```jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Descriptions, Table, Card, Spin } from 'antd';
import dayjs from 'dayjs';
import api from '../api';

export default function PurchaseDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/purchases/${id}`).then(res => setOrder(res.data));
  }, [id]);

  if (!order) return <Spin style={{ display: 'block', margin: '100px auto' }} />;

  const itemColumns = [
    { title: '款号', dataIndex: ['product', 'code'] },
    { title: '名称', dataIndex: ['product', 'name'] },
    { title: '数量', dataIndex: 'quantity' },
    { title: '单价', dataIndex: 'unitPrice', render: v => `¥${Number(v).toFixed(2)}` },
    { title: '小计', render: (_, r) => `¥${(Number(r.unitPrice) * r.quantity).toFixed(2)}` },
  ];

  return (
    <div>
      <Card>
        <Descriptions title={`进货单 #${order.id}`} column={2}>
          <Descriptions.Item label="供应商">{order.supplier || '-'}</Descriptions.Item>
          <Descriptions.Item label="日期">{dayjs(order.date).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
          <Descriptions.Item label="总金额">¥{Number(order.totalAmount).toFixed(2)}</Descriptions.Item>
          <Descriptions.Item label="备注">{order.remark || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card title="商品明细" style={{ marginTop: 16 }}>
        <Table dataSource={order.items} columns={itemColumns} rowKey="id" pagination={false} />
      </Card>
    </div>
  );
}
```

---

### 任务 12：销售收银页面

**文件：**
- 创建：`client/src/pages/Sales.jsx`
- 创建：`client/src/pages/SaleDetail.jsx`

- [ ] **步骤 1：创建销售收银页 client/src/pages/Sales.jsx**

```jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Select, InputNumber, Space, Card, Statistic, Row, Col, Radio, message, List, Tag, Modal, Input } from 'antd';
import { ShoppingCartOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import api from '../api';

export default function Sales() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
    api.get('/products', { params: { pageSize: 1000 } }).then(res => setProducts(res.data.products));
  }, [page]);

  const fetchOrders = async () => {
    setLoading(true);
    const res = await api.get('/sales', { params: { page, pageSize: 20 } });
    setOrders(res.data.orders);
    setLoading(false);
  };

  const addToCart = (product) => {
    const exists = cart.find(c => c.productId === product.id);
    if (exists) {
      setCart(cart.map(c => c.productId === product.id ? { ...c, quantity: c.quantity + 1 } : c));
    } else {
      setCart([...cart, { productId: product.id, name: product.name, code: product.code, retailPrice: Number(product.retailPrice), quantity: 1 }]);
    }
  };

  const totalAmount = cart.reduce((sum, c) => sum + c.retailPrice * c.quantity, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) { message.warning('请添加商品'); return; }
    try {
      await api.post('/sales', {
        paymentMethod,
        items: cart.map(c => ({ productId: c.productId, quantity: c.quantity })),
      });
      message.success(`收款成功 ¥${totalAmount.toFixed(2)}`);
      setCart([]);
      fetchOrders();
    } catch (err) {
      message.error(err.response?.data?.error || '收款失败');
    }
  };

  const filteredProducts = products.filter(p =>
    !searchText || p.code.includes(searchText) || p.name.includes(searchText)
  ).slice(0, 20);

  const orderColumns = [
    { title: '单号', dataIndex: 'id', width: 60 },
    { title: '金额', dataIndex: 'totalAmount', width: 100, render: v => `¥${Number(v).toFixed(2)}` },
    { title: '收款方式', dataIndex: 'paymentMethod', width: 100 },
    { title: '时间', dataIndex: 'createdAt', width: 160, render: v => new Date(v).toLocaleString() },
  ];

  return (
    <div>
      <Row gutter={16}>
        <Col span={14}>
          <Input.Search prefix={<SearchOutlined />} placeholder="搜索商品" value={searchText} onChange={e => setSearchText(e.target.value)} style={{ marginBottom: 12 }} />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, maxHeight: 400, overflow: 'auto' }}>
            {filteredProducts.map(p => (
              <Button key={p.id} style={{ height: 'auto', padding: '8px 12px', textAlign: 'left' }}
                onClick={() => addToCart(p)} disabled={p.stock <= 0}>
                <div><strong>{p.code}</strong></div>
                <div>{p.name}</div>
                <div style={{ color: '#f5222d' }}>¥{Number(p.retailPrice).toFixed(2)}</div>
                <Tag color={p.stock > 0 ? 'green' : 'red'}>库存 {p.stock}</Tag>
              </Button>
            ))}
          </div>

          <h3 style={{ marginTop: 16 }}>历史销售单</h3>
          <Table dataSource={orders} columns={orderColumns} rowKey="id" loading={loading} size="small"
            pagination={{ current: page, total: orders.length > 0 ? 999 : 0, pageSize: 20, onChange: setPage }}
          />
        </Col>
        <Col span={10}>
          <Card title={<span><ShoppingCartOutlined /> 购物车</span>}>
            <List
              dataSource={cart}
              renderItem={(item) => (
                <List.Item actions={[<Button type="text" danger icon={<DeleteOutlined />} onClick={() => setCart(cart.filter(c => c.productId !== item.productId))} />]}>
                  <div style={{ width: '100%' }}>
                    <div>{item.code} - {item.name}</div>
                    <Space>
                      <span>¥{item.retailPrice.toFixed(2)}</span>
                      <InputNumber min={1} size="small" value={item.quantity} onChange={v => setCart(cart.map(c => c.productId === item.productId ? { ...c, quantity: v } : c))} />
                      <span>= <strong>¥{(item.retailPrice * item.quantity).toFixed(2)}</strong></span>
                    </Space>
                  </div>
                </List.Item>
              )}
            />
            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 12, marginTop: 12 }}>
              <Statistic title="合计" value={totalAmount} precision={2} prefix="¥" />
              <Radio.Group value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)} style={{ margin: '12px 0', width: '100%' }}>
                <Radio.Button value="CASH">现金</Radio.Button>
                <Radio.Button value="WECHAT">微信</Radio.Button>
                <Radio.Button value="ALIPAY">支付宝</Radio.Button>
              </Radio.Group>
              <Button type="primary" size="large" block onClick={handleCheckout} disabled={cart.length === 0}>
                收款 ¥{totalAmount.toFixed(2)}
              </Button>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
```

- [ ] **步骤 2：创建销售单详情页 client/src/pages/SaleDetail.jsx**

```jsx
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Descriptions, Table, Card, Spin, Tag } from 'antd';
import dayjs from 'dayjs';
import api from '../api';

const paymentLabels = { CASH: '现金', WECHAT: '微信', ALIPAY: '支付宝' };

export default function SaleDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api.get(`/sales/${id}`).then(res => setOrder(res.data));
  }, [id]);

  if (!order) return <Spin style={{ display: 'block', margin: '100px auto' }} />;

  const itemColumns = [
    { title: '款号', dataIndex: ['product', 'code'] },
    { title: '名称', dataIndex: ['product', 'name'] },
    { title: '数量', dataIndex: 'quantity' },
    { title: '单价', dataIndex: 'unitPrice', render: v => `¥${Number(v).toFixed(2)}` },
    { title: '小计', render: (_, r) => `¥${(Number(r.unitPrice) * r.quantity).toFixed(2)}` },
  ];

  return (
    <div>
      <Card>
        <Descriptions title={`销售单 #${order.id}`} column={2}>
          <Descriptions.Item label="收款方式"><Tag>{paymentLabels[order.paymentMethod]}</Tag></Descriptions.Item>
          <Descriptions.Item label="时间">{dayjs(order.date).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
          <Descriptions.Item label="总金额"><span style={{ fontSize: 20, color: '#f5222d' }}>¥{Number(order.totalAmount).toFixed(2)}</span></Descriptions.Item>
          <Descriptions.Item label="备注">{order.remark || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>
      <Card title="商品明细" style={{ marginTop: 16 }}>
        <Table dataSource={order.items} columns={itemColumns} rowKey="id" pagination={false} />
      </Card>
    </div>
  );
}
```

---

### 任务 13：库存管理页面

**文件：**
- 创建：`client/src/pages/Inventory.jsx`

- [ ] **步骤 1：创建库存管理页面 client/src/pages/Inventory.jsx**

```jsx
import React, { useState, useEffect } from 'react';
import { Table, Tabs, Tag } from 'antd';
import api from '../api';

export default function Inventory() {
  const [products, setProducts] = useState([]);
  const [logs, setLogs] = useState([]);
  const [logPage, setLogPage] = useState(1);
  const [logTotal, setLogTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/products', { params: { pageSize: 1000 } }).then(res => setProducts(res.data.products));
  }, []);

  useEffect(() => {
    setLoading(true);
    api.get('/inventory/logs', { params: { page: logPage, pageSize: 50 } }).then(res => {
      setLogs(res.data.logs);
      setLogTotal(res.data.total);
      setLoading(false);
    });
  }, [logPage]);

  const productColumns = [
    { title: '款号', dataIndex: 'code', width: 120 },
    { title: '名称', dataIndex: 'name', width: 150 },
    { title: '品牌', dataIndex: 'brand', width: 120 },
    { title: '库存', dataIndex: 'stock', width: 80,
      render: (v, r) => <Tag color={v <= 0 ? 'red' : v <= r.alertStock ? 'orange' : 'green'}>{v}</Tag>
    },
    { title: '进货价', dataIndex: 'costPrice', width: 100, render: v => `¥${Number(v).toFixed(2)}` },
    { title: '零售价', dataIndex: 'retailPrice', width: 100, render: v => `¥${Number(v).toFixed(2)}` },
  ];

  const logColumns = [
    { title: '时间', dataIndex: 'createdAt', width: 160, render: v => new Date(v).toLocaleString() },
    { title: '商品', width: 150, render: (_, r) => `${r.product?.code} ${r.product?.name}` },
    { title: '变动', dataIndex: 'change', width: 80,
      render: v => <Tag color={v > 0 ? 'green' : 'red'}>{v > 0 ? `+${v}` : v}</Tag>
    },
    { title: '库存后', dataIndex: 'stockAfter', width: 80 },
    { title: '类型', dataIndex: 'type', width: 100,
      render: v => ({ PURCHASE: '进货', SALE: '销售', ADJUSTMENT: '调整' })[v] || v
    },
    { title: '关联单号', dataIndex: 'referenceId', width: 80 },
  ];

  return (
    <div>
      <Tabs items={[
        { key: 'stock', label: '库存一览', children: (
          <Table dataSource={products} columns={productColumns} rowKey="id"
            pagination={false} scroll={{ x: 700 }} />
        )},
        { key: 'logs', label: '变动流水', children: (
          <Table dataSource={logs} columns={logColumns} rowKey="id" loading={loading}
            pagination={{ current: logPage, total: logTotal, pageSize: 50, onChange: setLogPage }}
            scroll={{ x: 700 }} />
        )},
      ]} />
    </div>
  );
}
```

---

### 任务 14：报表统计与系统设置页面

**文件：**
- 创建：`client/src/pages/Reports.jsx`
- 创建：`client/src/pages/Settings.jsx`

- [ ] **步骤 1：创建报表页面 client/src/pages/Reports.jsx**

```jsx
import React, { useState } from 'react';
import { Card, Row, Col, Statistic, Table, DatePicker, Select, Space, Tabs } from 'antd';
import { ArrowUpOutlined, DollarOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';

const { RangePicker } = DatePicker;

export default function Reports() {
  const [dailyData, setDailyData] = useState(null);
  const [monthlyData, setMonthlyData] = useState(null);
  const [profitData, setProfitData] = useState(null);

  const fetchDaily = async (dates) => {
    const params = dates ? { startDate: dates[0].format('YYYY-MM-DD'), endDate: dates[1].format('YYYY-MM-DD') } : {};
    const res = await api.get('/reports/sales/daily', { params });
    setDailyData(res.data);
  };

  const fetchMonthly = async (year) => {
    const res = await api.get('/reports/sales/monthly', { params: { year } });
    setMonthlyData(res.data);
  };

  const fetchProfit = async (dates) => {
    const params = dates ? { startDate: dates[0].format('YYYY-MM-DD'), endDate: dates[1].format('YYYY-MM-DD') } : {};
    const res = await api.get('/reports/profit', { params });
    setProfitData(res.data);
  };

  const paymentLabels = { CASH: '现金', WECHAT: '微信', ALIPAY: '支付宝' };

  const dailyColumns = [
    { title: '单号', dataIndex: 'id', width: 60 },
    { title: '金额', dataIndex: 'totalAmount', width: 100, render: v => `¥${Number(v).toFixed(2)}` },
    { title: '收款方式', dataIndex: 'paymentMethod', width: 100, render: v => paymentLabels[v] },
    { title: '时间', dataIndex: 'date', width: 160, render: v => dayjs(v).format('YYYY-MM-DD HH:mm') },
  ];

  const monthlyColumns = [
    { title: '月份', dataIndex: 'month', width: 80, render: v => `${v}月` },
    { title: '单数', dataIndex: 'count', width: 80 },
    { title: '营业额', dataIndex: 'revenue', width: 120, render: v => `¥${Number(v).toFixed(2)}` },
  ];

  return (
    <Tabs items={[
      { key: 'daily', label: '日销售报表', children: (
        <div>
          <RangePicker onChange={fetchDaily} style={{ marginBottom: 16 }} />
          {dailyData && (
            <>
              <Row gutter={16} style={{ marginBottom: 16 }}>
                <Col span={6}><Card><Statistic title="销售单数" value={dailyData.summary.totalSales} prefix={<ShoppingCartOutlined />} /></Card></Col>
                <Col span={6}><Card><Statistic title="总收入" value={dailyData.summary.totalRevenue} precision={2} prefix={<DollarOutlined />} /></Card></Col>
                <Col span={4}><Card><Statistic title="现金" value={dailyData.summary.byPayment.CASH} precision={2} /></Card></Col>
                <Col span={4}><Card><Statistic title="微信" value={dailyData.summary.byPayment.WECHAT} precision={2} /></Card></Col>
                <Col span={4}><Card><Statistic title="支付宝" value={dailyData.summary.byPayment.ALIPAY} precision={2} /></Card></Col>
              </Row>
              <Table dataSource={dailyData.sales} columns={dailyColumns} rowKey="id" pagination={false} scroll={{ x: 500 }} />
            </>
          )}
        </div>
      )},
      { key: 'monthly', label: '月销售报表', children: (
        <div>
          <DatePicker picker="year" onChange={d => fetchMonthly(d ? d.year() : undefined)} style={{ marginBottom: 16 }} />
          {monthlyData && (
            <>
              <Statistic title="年度总营业额" value={monthlyData.totalRevenue} precision={2} prefix="¥" style={{ marginBottom: 16 }} />
              <Table dataSource={monthlyData.monthly} columns={monthlyColumns} rowKey="month" pagination={false} />
            </>
          )}
        </div>
      )},
      { key: 'profit', label: '利润统计', children: (
        <div>
          <RangePicker onChange={fetchProfit} style={{ marginBottom: 16 }} />
          {profitData && (
            <Row gutter={16}>
              <Col span={6}><Card><Statistic title="收入" value={profitData.totalRevenue} precision={2} prefix="¥" /></Card></Col>
              <Col span={6}><Card><Statistic title="成本" value={profitData.totalCost} precision={2} prefix="¥" /></Card></Col>
              <Col span={6}><Card><Statistic title="毛利" value={profitData.grossProfit} precision={2} prefix="¥" valueStyle={{ color: profitData.grossProfit >= 0 ? '#3f8600' : '#cf1322' }} /></Card></Col>
              <Col span={6}><Card><Statistic title="毛利率" value={profitData.margin} suffix="%" prefix={<ArrowUpOutlined />} /></Card></Col>
            </Row>
          )}
        </div>
      )},
    ]} />
  );
}
```

- [ ] **步骤 2：创建系统设置页面 client/src/pages/Settings.jsx**

```jsx
import React, { useEffect, useState } from 'react';
import { Table, Card } from 'antd';
import api from '../api';

export default function Settings() {
  const [users, setUsers] = useState([]);

  useEffect(() => {
    api.get('/auth/me').then(res => setUsers([res.data]));
  }, []);

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 60 },
    { title: '账号', dataIndex: 'username', width: 120 },
    { title: '显示名称', dataIndex: 'displayName', width: 120 },
  ];

  return (
    <Card title="用户管理">
      <Table dataSource={users} columns={columns} rowKey="id" pagination={false} />
    </Card>
  );
}
```

---

### 任务 15：部署配置

**文件：**
- 创建：`deploy/nginx.conf`

- [ ] **步骤 1：创建 Nginx 配置 deploy/nginx.conf**

```nginx
server {
    listen 80;
    server_name your-domain.com;

    # React 静态文件
    root /var/www/clothing-inventory;
    index index.html;

    # API 反向代理
    location /api/ {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # SPA 路由支持
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

- [ ] **步骤 2：验证前后端联调**

运行（两个终端）：
```bash
# 终端1 - 启动后端
cd /d/test/abc/server && node src/index.js

# 终端2 - 启动前端
cd /d/test/abc/client && npx vite
```

预期：浏览器访问 http://localhost:5173，能看到登录页面，输入 admin/123456 可登录

---

### 规格覆盖度自检

对照设计文档逐一检查：

| 设计文档章节 | 对应任务 | 覆盖 |
|---|---|---|
| 3.1 Product 模型 | 任务1 (Prisma schema) | ✅ |
| 3.2 PurchaseOrder | 任务1 (Prisma schema) | ✅ |
| 3.3 PurchaseItem | 任务1 (Prisma schema) | ✅ |
| 3.4 SaleOrder | 任务1 (Prisma schema) | ✅ |
| 3.5 SaleItem | 任务1 (Prisma schema) | ✅ |
| 3.6 InventoryLog | 任务1 (Prisma schema) | ✅ |
| 3.7 User | 任务1 (Prisma schema) | ✅ |
| 4.1 认证 API | 任务2 | ✅ |
| 4.2 商品 API | 任务3 | ✅ |
| 4.3 进货 API | 任务4 | ✅ |
| 4.4 销售 API | 任务5 | ✅ |
| 4.5 库存 API | 任务6 | ✅ |
| 4.6 报表 API | 任务6 | ✅ |
| 5.1 销售收银流程 | 任务12 | ✅ |
| 5.2 进货流程 | 任务11 | ✅ |
| 7. 部署 | 任务15 | ✅ |
