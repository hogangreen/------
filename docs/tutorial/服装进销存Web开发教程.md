# 服装进销存 Web 应用 — 从零开始的开发教程

> 适合人群：有基本编程概念但未系统学过 Web 开发的学生
> 源码项目：本教程所使用的完整项目代码

---

## 目录

1. [整体架构：一张图看懂 Web 应用](#1-整体架构一张图看懂-web-应用)
2. [技术栈全景：每个工具是干什么的](#2-技术栈全景每个工具是干什么的)
3. [前后端通信原理：数据到底是怎么跑的](#3-前后端通信原理数据到底是怎么跑的)
4. [项目初始化：从零搭起架子](#4-项目初始化从零搭起架子)
5. [数据库设计与 Prisma ORM](#5-数据库设计与-prisma-orm)
6. [后端 API 开发：Express 路由详解](#6-后端-api-开发express-路由详解)
7. [前端页面开发：React + Ant Design](#7-前端页面开发react--ant-design)
8. [完整的请求示例：创建一个进货单](#8-完整的请求示例创建一个进货单)
9. [部署上线](#9-部署上线)
10. [总结与延伸](#10-总结与延伸)

---

## 1. 整体架构：一张图看懂 Web 应用

```
┌─────────────────────────────────────────────────────────────┐
│                        用户浏览器                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              React 前端 (localhost:5173)              │   │
│  │  ┌─────────┐  ┌──────────┐  ┌────────────────────┐  │   │
│  │  │ 登录页面 │  │ 商品管理  │  │  销售收银页面      │  │   │
│  │  ├─────────┤  ├──────────┤  ├────────────────────┤  │   │
│  │  │ 进货管理 │  │ 库存管理  │  │  报表统计页面      │  │   │
│  │  └─────────┘  └──────────┘  └────────────────────┘  │   │
│  │                        │                             │   │
│  │              axios 发送 HTTP 请求                     │   │
│  └──────────────────────┬───────────────────────────────┘   │
└─────────────────────────┼───────────────────────────────────┘
                          │  axios/fetch
                          │  http://localhost:5173/api/xxx
                          │  (开发时通过 Vite 代理转发)
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Express 后端 (localhost:3000)              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────────┐  │
│  │ 认证路由  │  │ 商品路由  │  │ 进货路由  │  │  销售路由   │  │
│  ├──────────┤  ├──────────┤  ├──────────┤  ├────────────┤  │
│  │ 库存路由  │  │ 报表路由  │  │ 中间件    │  │  Prisma    │  │
│  └──────────┘  └──────────┘  └──────────┘  └──────┬─────┘  │
│                                                    │         │
│                  Prisma ORM                         │         │
└──────────────────────┬──────────────────────────────┘         │
                       │          SQL 语句                       │
                       ▼                                        │
┌──────────────────────────────────────────────────────────────┐│
│                      MySQL 数据库                             ││
│   ┌─────────┐  ┌──────────────┐  ┌──────────┐               ││
│   │ Product │  │ PurchaseOrder │  │ SaleOrder │               ││
│   ├─────────┤  ├──────────────┤  ├──────────┤               ││
│   │ User    │  │ InventoryLog │  │ ...      │               ││
│   └─────────┘  └──────────────┘  └──────────┘               ││
└──────────────────────────────────────────────────────────────┘
```

### 核心概念

这个架构叫 **前后端分离**（Frontend-Backend Separation）：

- **前端**（Frontend） = 你看到的页面。HTML + CSS + JavaScript，运行在**浏览器**里
- **后端**（Backend） = 你看不到的服务器程序。处理数据、存数据库，运行在**服务器**上
- **数据库**（Database） = 存数据的地方。类似 Excel 表格，但更强大

前后端之间通过 **HTTP 请求** 通信，数据格式用 **JSON**。

---

## 2. 技术栈全景：每个工具是干什么的

### 2.1 前端部分

| 技术 | 作用 | 类比 |
|------|------|------|
| **React 18** | 构建用户界面的 JavaScript 库 | 搭页面的"乐高积木" |
| **Vite** | 前端构建工具，开发时热更新，打包时压缩优化 | 自动化的"装修队" |
| **Ant Design 5** | 现成的 UI 组件库（表格、按钮、弹窗等） | 装修的"预制件" |
| **React Router 6** | 前端路由，管理页面跳转（/sales、/products） | 商场的"路牌" |
| **Axios** | 发送 HTTP 请求的工具 | 前端的"快递员" |
| **Day.js** | 日期格式化库 | 日历工具 |

### 2.2 后端部分

| 技术 | 作用 | 类比 |
|------|------|------|
| **Node.js** | 在服务器上运行 JavaScript 的环境 | 后端的"发动机" |
| **Express** | Web 框架，处理 HTTP 请求和路由 | 餐厅的"服务员" |
| **Prisma** | ORM（对象关系映射），用 JavaScript 操作数据库 | 翻译官（JS ↔ SQL） |
| **JWT** | JSON Web Token，用户登录后发的一张"身份证" | 会员卡 |
| **bcryptjs** | 密码加密库 | 密码"搅碎机" |

### 2.3 数据库

| 技术 | 作用 |
|------|------|
| **MySQL 8** | 关系型数据库，用表格存数据 |
| **SQL** | 数据库查询语言，Prisma 帮我们自动生成 |

### 2.4 开发工具

| 工具 | 作用 |
|------|------|
| **npm** | Node.js 包管理器，安装第三方库 |
| **npx** | 执行 npm 包的命令工具 |
| **curl** | 命令行 HTTP 工具，测试 API |

---

## 3. 前后端通信原理：数据到底是怎么跑的

> ⭐ **这是最重要的部分，理解了这里就理解了 Web 开发的核心。**

### 3.1 什么是 HTTP 请求？

当你在浏览器里访问一个网站，浏览器会发送 **HTTP 请求** 到服务器，服务器处理完后返回 **HTTP 响应**。

```
你（浏览器）               服务器
    │                       │
    │─── 请求 ─────────────→│
    │   "我要登录"           │   处理请求
    │                       │   (查数据库、验证密码)
    │←── 响应 ──────────────│
    │   "登录成功，这是你的  │
    │    用户信息和令牌"     │
```

### 3.2 请求方法（动词）

HTTP 定义了几个"动作"来表示你想做什么：

| 方法 | 含义 | 本项目的例子 |
|------|------|-------------|
| **GET** | 获取数据（查） | 获取商品列表、获取销售单详情 |
| **POST** | 创建数据（增） | 创建进货单、登录 |
| **PUT** | 更新数据（改） | 修改商品信息 |
| **DELETE** | 删除数据（删） | 删除销售单 |

这对应了数据库的 **CRUD**：Create（创建）、Read（读取）、Update（更新）、Delete（删除）。

### 3.3 RESTful API 是什么？

RESTful API 是一种设计风格，把每个"东西"（资源）映射到一个 URL：

```
GET    /api/products          → 获取所有商品
POST   /api/products          → 创建新商品
GET    /api/products/1        → 获取 ID=1 的商品
PUT    /api/products/1        → 修改 ID=1 的商品
DELETE /api/products/1        → 删除 ID=1 的商品
```

用**名词**表示资源，用**HTTP 方法**表示动作。

### 3.4 JSON 数据格式

前后端传递的数据用 JSON（JavaScript Object Notation）格式：

```json
{
  "name": "卫衣",
  "price": 199.00,
  "stock": 50
}
```

JSON 的好处：
- **人类可读** — 一看就懂
- **语言无关** — 任何编程语言都能解析
- **轻量** — 比 XML 省流量

### 3.5 一次完整的请求-响应周期

以"用户登录"为例，这是**最典型**的前后端交互：

```
Step 1: 用户在浏览器输入账号密码，点击登录

Step 2（前端）: React 页面中的代码执行：
```javascript
// Login.jsx
const res = await axios.post('/api/auth/login', {
  username: 'admin',
  password: '123456'
});
```

Step 3: 浏览器把数据打包成 HTTP 请求发送到服务器：
```
POST /api/auth/login HTTP/1.1
Content-Type: application/json

{"username":"admin","password":"123456"}
```

Step 4（后端）: Express 收到请求，路由匹配到 auth.js：
```javascript
router.post('/login', async (req, res) => {
  // req.body = { username: 'admin', password: '123456' }
  const user = await prisma.user.findUnique({ where: { username } });
  // ... 验证密码 ...
  const token = generateToken(user);
  res.json({ token, user: { id: 1, username: 'admin', displayName: '管理员' } });
});
```

Step 5: 服务器返回 HTTP 响应：
```
HTTP/1.1 200 OK
Content-Type: application/json

{"token":"eyJ...","user":{"id":1,"username":"admin","displayName":"管理员"}}
```

Step 6（前端）: axios 收到响应，res.data 就是上面的 JSON：
```javascript
// 拿到 token 后存到 localStorage
localStorage.setItem('token', res.data.token);
// 跳转到销售页面
navigate('/sales');
```

Step 7: 浏览器显示销售页面，一次请求完成 ✅

### 3.6 图解数据流（以"创建进货单"为例）

```
┌────── 前端（浏览器） ──────┐          ┌────── 后端（服务器） ──────┐          ┌── 数据库 ──┐
│                            │          │                           │          │           │
│  1. 用户点击"提交"按钮      │          │                           │          │           │
│  2. React 收集表单数据      │          │                           │          │           │
│  3. axios.post() 发送请求   │──JSON──→│  4. Express 路由匹配       │          │           │
│                            │          │  5. 解析 req.body         │──SQL──→  │  6. 执行   │
│                            │          │  7. Prisma 操作数据库     │          │  写入操作  │
│                            │          │  8. 返回结果给前端        │←──结果──│           │
│  9. axios 收到响应         │←──JSON──│                           │          │           │
│  10. React 更新页面        │          │                           │          │           │
│  11. 提示"创建成功"        │          │                           │          │           │
└────────────────────────────┘          └───────────────────────────┘          └───────────┘
```

### 3.7 开发时的代理配置

你注意到没有：前端在 `localhost:5173`，后端在 `localhost:3000`，但它们都在同一台电脑上。

浏览器有 **同源策略**（Same-Origin Policy），`localhost:5173` 不能直接请求 `localhost:3000`（端口不同就算不同源）。解决办法是 Vite 的代理配置：

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': 'http://localhost:3000'  // 前端请求 /api/xxx 自动转发到后端
  }
}
```

所以前端代码里写的 `axios.post('/api/auth/login', ...)` 实际上会被转发到 `http://localhost:3000/api/auth/login`。

**部署到生产环境后**，Nginx 做同样的事：

```nginx
location /api/ {
    proxy_pass http://127.0.0.1:3000;
}
```

---

## 4. 项目初始化：从零搭起架子

### 4.1 创建项目目录

```
/  ← 项目根目录 D:\test\abc
├── server/          ← 后端代码
├── client/          ← 前端代码
├── deploy/          ← 部署配置
└── docs/            ← 文档
```

### 4.2 后端初始化

```bash
cd server
npm init -y                    # 生成 package.json
npm install express            # Web 框架
npm install @prisma/client     # 数据库 ORM
npm install bcryptjs           # 密码加密
npm install cors               # 跨域支持
npm install jsonwebtoken       # JWT 令牌
npm install dotenv             # 环境变量加载
npm install prisma --save-dev  # Prisma CLI（开发工具）
```

**每个包的作用：**

| 包 | 为什么需要 |
|------|-----------|
| `express` | 处理 HTTP 请求，写路由 |
| `@prisma/client` | 在代码里操作数据库 |
| `bcryptjs` | 密码不能明文存，要哈希加密 |
| `cors` | 让前端能跨域请求后端 |
| `jsonwebtoken` | 用户登录后发一个令牌，后续请求带着它 |
| `dotenv` | 把 `.env` 文件里的配置加载到环境变量 |
| `prisma` (开发依赖) | 数据库迁移、生成客户端代码 |

### 4.3 package.json 的关键配置

```json
{
  "type": "module",     // ← 使用 ES Module 语法（import/export）
  "scripts": {
    "dev": "node src/index.js"
  }
}
```

`"type": "module"` 表示我们用 `import` 而不是 `require`。

### 4.4 前端初始化

```bash
npm create vite@latest client -- --template react  # 用 Vite 创建 React 项目
cd client
npm install antd              # UI 组件库
npm install react-router-dom  # 路由
npm install axios             # HTTP 请求
npm install dayjs             # 日期处理
```

---

## 5. 数据库设计与 Prisma ORM

### 5.1 ORM 是什么？

**ORM** = Object Relational Mapping（对象关系映射）

简单说：**让你用 JavaScript 写数据库操作，不用写 SQL**。

```
不用 ORM 你要写：
  INSERT INTO products (code, name, stock) VALUES ('A001', '卫衣', 100)

用 ORM 你写：
  prisma.product.create({ data: { code: 'A001', name: '卫衣', stock: 100 } })
```

### 5.2 定义数据模型

在 `prisma/schema.prisma` 里定义模型：

```prisma
model Product {
  id          Int      @id @default(autoincrement())  // 自增主键
  code        String   @unique                        // 款号，唯一
  name        String                                  // 商品名称
  brand       String                                  // 品牌
  category    String                                  // 分类
  costPrice   Decimal  @db.Decimal(10, 2)             // 进货价
  retailPrice Decimal  @db.Decimal(10, 2)             // 零售价
  stock       Int      @default(0)                    // 当前库存
  alertStock  Int      @default(5)                    // 预警阈值
  createdAt   DateTime @default(now())                // 创建时间
  updatedAt   DateTime @updatedAt                     // 更新时间
  items       PurchaseItem[]                          // 关联的进货明细
  saleItems   SaleItem[]                              // 关联的销售明细
  inventoryLogs InventoryLog[]                        // 关联的库存日志
}
```

每个字段的含义：
- `@id @default(autoincrement())` — 自动递增，每新增一条记录自动 +1
- `@unique` — 这个字段的值不能重复
- `@db.Decimal(10, 2)` — 10 位数，其中 2 位小数（精确到分）
- `@default(now())` — 创建时自动填当前时间
- `@updatedAt` — 修改时自动更新时间
- `PurchaseItem[]` — 一对多关系，一个商品对应多条进货明细

### 5.3 数据关系

```
Product 1 ──── * PurchaseItem * ──── 1 PurchaseOrder
  │                                      │
  │           SaleItem                    │
  │              │                        │
  │           SaleOrder                   │
  │                                      │
  └──── * InventoryLog
```

- `1 ──── *` = 一对多关系（一个商品对应多条进货明细）
- 外键（FK）维护关系，比如 `PurchaseItem.productId` 指向 `Product.id`

### 5.4 迁移：把模型变成数据库表

```bash
npx prisma migrate dev --name init
```

这个命令：
1. 读取 `schema.prisma`
2. 生成对应的 SQL 建表语句
3. 在 MySQL 中执行 SQL
4. 生成 Prisma Client（供代码调用）

### 5.5 Prisma Client 用法示例

```javascript
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

// 查询所有商品
const products = await prisma.product.findMany();

// 按 ID 查询
const product = await prisma.product.findUnique({ where: { id: 1 } });

// 创建商品
const newProduct = await prisma.product.create({
  data: { code: 'A001', name: '卫衣', stock: 100 }
});

// 更新库存
await prisma.product.update({
  where: { id: 1 },
  data: { stock: { increment: 10 } }  // 库存 +10
});

// 删除
await prisma.product.delete({ where: { id: 1 } });
```

---

## 6. 后端 API 开发：Express 路由详解

### 6.1 入口文件 server/src/index.js

```javascript
import express from 'express';
import cors from 'cors';
import 'dotenv/config';            // 加载 .env 文件

const app = express();
app.use(cors());                   // 允许跨域请求
app.use(express.json());           // 解析请求体中的 JSON

// 挂载路由
app.use('/api/auth', authRouter);
app.use('/api/products', productRouter);
app.use('/api/purchases', purchaseRouter);
app.use('/api/sales', saleRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/reports', reportRouter);

// 统一错误处理
app.use((err, req, res, next) => {
  res.status(500).json({ error: err.message });
});

app.listen(3000);
```

**关键点：**
- `express.json()` — 把请求体中的 JSON 字符串解析成 JavaScript 对象，这样 `req.body` 就能直接用了
- `app.use('/api/auth', router)` — 所有 `/api/auth/xxx` 的请求都交给 authRouter 处理

### 6.2 路由文件的结构（以 auth.js 为例）

```javascript
import { Router } from 'express';
const router = Router();

router.post('/login', async (req, res) => {
  // 1. 从请求体中提取数据
  const { username, password } = req.body;

  // 2. 查数据库
  const user = await prisma.user.findUnique({ where: { username } });

  // 3. 验证密码
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: '账号或密码错误' });
  }

  // 4. 生成 JWT 令牌
  const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });

  // 5. 返回响应
  res.json({ token, user: { id: user.id, username: user.username } });
});
```

### 6.3 asyncHandler 的作用

Express 4.x 有个坑：异步路由里的错误不会被自动捕获：

```javascript
// 这样写，出错时 Express 不会自动处理
router.post('/login', async (req, res) => {
  const user = await someAsyncFunction();  // 如果这里抛异常...
  res.json(user);  // 永远不会执行到这里，但请求会一直挂起
});
```

解决方法是用 `asyncHandler` 包裹：

```javascript
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

// 使用
router.post('/login', asyncHandler(async (req, res) => {
  const user = await someAsyncFunction();  // 这里抛异常 → catch → next(err) → 错误处理器
  res.json(user);
}));
```

### 6.4 JWT 认证中间件

```javascript
export function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  // 检查请求头里有没有 Bearer token
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: '未登录' });
  }
  try {
    // 验证 token，解析出用户信息
    req.user = jwt.verify(header.split(' ')[1], JWT_SECRET);
    next();  // 验证通过，继续处理
  } catch {
    return res.status(401).json({ error: '登录已过期' });
  }
}
```

**工作原理：**
1. 用户登录 → 服务器返回 JWT token
2. 前端把 token 存到 `localStorage`
3. 每次请求都在请求头带上 `Authorization: Bearer <token>`
4. 服务器验证 token，通过才允许访问

```
前端                                 后端
 │                                    │
 │  POST /api/login                   │
 │  → 返回 token                     │
 │                                    │
 │  GET /api/products                 │
 │  Authorization: Bearer eyJ...      │
 │  ──────────────────────────────→  │  验证 token ✅
 │                                    │  → 返回商品数据
```

### 6.5 事务处理（$transaction）

进货和销售操作需要同时修改多个表，用事务保证**要么全部成功，要么全部失败**：

```javascript
const order = await prisma.$transaction(async (tx) => {
  // 1. 创建进货单
  const order = await tx.purchaseOrder.create({ data: { ... } });

  // 2. 更新每个商品的库存
  for (const item of items) {
    await tx.product.update({
      where: { id: item.productId },
      data: { stock: { increment: item.quantity } }
    });
  }

  // 3. 记录库存变动日志
  await tx.inventoryLog.create({ data: { ... } });

  // 如果中间任何一步失败，所有操作自动回滚
  return order;
});
```

**为什么需要事务？** 想象一下：创建进货单成功了，但更新库存时服务器断电了。如果没有事务，数据就不一致了（付了钱没拿到货）。事务保证这些操作要么全部完成，要么就像没发生过一样。

---

## 7. 前端页面开发：React + Ant Design

### 7.1 组件化思维

React 的核心思想是把页面拆成独立的**组件**：

```
App.jsx                      ← 整个应用
├── Login.jsx                ← 登录页面
├── AppLayout.jsx            ← 主布局（左侧导航 + 右侧内容）
│   ├── Products.jsx         ← 商品管理页面
│   ├── Purchases.jsx        ← 进货管理页面
│   ├── PurchaseDetail.jsx   ← 进货单详情
│   ├── Sales.jsx            ← 销售收银页面
│   ├── SaleDetail.jsx       ← 销售单详情
│   ├── Inventory.jsx        ← 库存管理页面
│   ├── Reports.jsx          ← 报表统计页面
│   └── Settings.jsx         ← 系统设置页面
```

### 7.2 前端路由

React Router 管理页面跳转，不用每次都请求服务器：

```jsx
<Routes>
  <Route path="/login" element={<Login />} />
  <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
    <Route path="products" element={<Products />} />
    <Route path="purchases" element={<Purchases />} />
    <Route path="sales" element={<Sales />} />
    <Route path="inventory" element={<Inventory />} />
    {/* 更多路由... */}
  </Route>
</Routes>
```

**懒加载**（Lazy Loading）：用 `React.lazy()` 让页面按需加载，用户访问时才下载对应的 JS 文件：

```jsx
const Products = lazy(() => import('./pages/Products'));
// 用户点"商品管理"时才下载 Products.jsx 的代码
```

### 7.3 用 axios 发请求

封装一个统一的 API 实例，自动处理 token：

```javascript
// api/index.js
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });  // 基础路径

// 请求拦截器：每次发请求前自动带上 token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：token 过期时自动跳转到登录页
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
```

**为什么要有拦截器？** 如果每个请求都要手动写 `Authorization: Bearer xxx`，太麻烦了。拦截器自动帮我们做这件事。

### 7.4 一个典型的前端页面（以 Products.jsx 为例）

```jsx
import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Input, message } from 'antd';
import api from '../api';  // 导入封装好的 axios 实例

export default function Products() {
  // 1. 定义状态（state）
  const [products, setProducts] = useState([]);  // 商品列表
  const [loading, setLoading] = useState(false);  // 加载状态
  const [modalOpen, setModalOpen] = useState(false);  // 弹窗是否打开

  // 2. 组件加载时获取数据（useEffect）
  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    const res = await api.get('/products');  // ← 发送 GET 请求
    setProducts(res.data.products);          // ← 把返回的数据存到 state
    setLoading(false);
  };

  // 3. 渲染页面
  return (
    <div>
      <Button onClick={() => setModalOpen(true)}>新增商品</Button>
      <Table dataSource={products} columns={columns} loading={loading} />
    </div>
  );
}
```

### 7.5 React 的核心概念快速理解

| 概念 | 作用 | 类比 |
|------|------|------|
| **State（状态）** | 组件的"记忆"，变了页面自动重新渲染 | 黑板上的字 |
| **Props（属性）** | 父组件传给子组件的数据 | 给孩子的零花钱 |
| **useEffect** | 组件加载或更新时执行副作用（比如发请求） | 自动触发机关 |
| **useState** | 声明一个状态变量 | 给黑板贴标签 |
| **事件处理** | onClick、onChange 等用户操作 | 按开关 |

---

## 8. 完整的请求示例：创建一个进货单

这是理解前后端交互最好的例子，因为涉及多个表的事务操作。

### Step 1: 用户操作

用户在进货页面点击"新建进货单"，填写：
- 供应商：广州服装厂
- 商品：卫衣（A001）× 50 件，单价 ¥80
- 点击"提交"

### Step 2: 前端代码执行

```javascript
// Purchases.jsx
const handleCreate = async () => {
  // 收集表单数据
  const payload = {
    supplier: '广州服装厂',
    items: [
      { productId: 1, quantity: 50, unitPrice: 80 }
    ]
  };

  // 发送 POST 请求到后端
  const res = await api.post('/purchases', payload);
};
```

### Step 3: HTTP 请求（在浏览器开发者工具 Network 面板能看到）

```
POST http://localhost:5173/api/purchases
Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Content-Type: application/json

{
  "supplier": "广州服装厂",
  "items": [
    { "productId": 1, "quantity": 50, "unitPrice": 80 }
  ]
}
```

### Step 4: 后端接收并处理

```javascript
// purchases.js
router.post('/', asyncHandler(async (req, res) => {
  const { supplier, date, remark, items } = req.body;
  // req.body = 前端发来的 JSON（Express 自动解析）

  const order = await prisma.$transaction(async (tx) => {
    let totalAmount = 0;

    // 遍历每个商品
    for (const item of items) {
      const product = await tx.product.findUnique({
        where: { id: item.productId }
      });
      // 检查商品是否存在
      if (!product) throw new Error(`商品 ID ${item.productId} 不存在`);

      totalAmount += Number(item.unitPrice) * item.quantity;
    }

    // 创建进货单
    const order = await tx.purchaseOrder.create({
      data: {
        supplier: supplier || '',
        totalAmount,
        items: { create: [{ productId: 1, quantity: 50, unitPrice: 80 }] },
      },
    });

    // 增加库存
    await tx.product.update({
      where: { id: 1 },
      data: { stock: { increment: 50 } },  // 库存 +50
    });

    // 记录库存日志
    await tx.inventoryLog.create({
      data: {
        productId: 1,
        change: 50,           // +50
        stockAfter: 150,       // 变动后库存
        type: 'PURCHASE',      // 类型：进货
        referenceId: order.id, // 关联的单号
      },
    });

    return order;
  });

  res.status(201).json(order);  // 返回创建成功的订单
}));
```

### Step 5: 后端返回响应

```
HTTP/1.1 201 Created
Content-Type: application/json

{
  "id": 1,
  "supplier": "广州服装厂",
  "totalAmount": 4000.00,
  "date": "2026-05-18T02:50:00.000Z",
  "remark": null,
  "createdAt": "2026-05-18T02:50:00.000Z"
}
```

### Step 6: 前端收到响应

```javascript
// res.data = 上面的 JSON
message.success('进货单已创建');  // 提示用户
fetchOrders();                    // 刷新列表，看到新数据
```

### 完整数据流时间线

```
时间 →→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→→

用户                   前端(React)            后端(Express)         MySQL
 │                       │                      │                   │
 │ 点击"新建进货单"       │                      │                   │
 │────────────────────→ │                      │                   │
 │                       │                      │                   │
 │                       │ 打开弹窗              │                   │
 │                       │← 显示表单             │                   │
 │                       │                      │                   │
 │ 输入供应商、选择商品   │                      │                   │
 │────────────────────→ │                      │                   │
 │                       │                      │                   │
 │ 点击"提交"            │                      │                   │
 │────────────────────→ │                      │                   │
 │                       │                      │                   │
 │                       │ axios.post()         │                   │
 │                       │───────────────────→ │                   │
 │                       │                      │                   │
 │                       │                      │ 事务开始           │
 │                       │                      │───→               │
 │                       │                      │                   │
 │                       │                      │ 查询商品           │
 │                       │                      │───→               │
 │                       │                      │←─── {id:1,name..} │
 │                       │                      │                   │
 │                       │                      │ 创建进货单         │
 │                       │                      │───→               │
 │                       │                      │←─── {id:1,...}    │
 │                       │                      │                   │
 │                       │                      │ 增加库存(+50)      │
 │                       │                      │───→               │
 │                       │                      │←─── {stock:150}    │
 │                       │                      │                   │
 │                       │                      │ 记录库存日志       │
 │                       │                      │───→               │
 │                       │                      │←─── OK            │
 │                       │                      │                   │
 │                       │                      │ 事务提交           │
 │                       │                      │───→               │
 │                       │                      │                   │
 │                       │  ←── 201 {id:1,...}  │                   │
 │                       │                      │                   │
 │                       │ message.success()    │                   │
 │                       │ fetchOrders() → 刷新 │                   │
 │                       │                      │                   │
 │ 看到"进货单已创建"     │                      │                   │
 │←──────────────────── │                      │                   │
 │                       │                      │                   │
```

---

## 9. 部署上线

### 9.1 构建前端

```bash
cd client
npx vite build  # 生成 dist/ 目录（纯 HTML + CSS + JS）
```

构建产物可以直接用 Nginx 服务器：

```nginx
server {
    listen 80;
    root /var/www/clothing-inventory;  # dist/ 放到这里
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:3000;  # API 请求转发到 Node.js
    }

    location / {
        try_files $uri $uri/ /index.html;  # SPA 路由支持
    }
}
```

### 9.2 Vite 开发代理 vs Nginx 生产代理

| 环境 | 代理方式 | 配置位置 |
|------|---------|---------|
| 开发（本机） | Vite proxy | `vite.config.js` |
| 生产（服务器） | Nginx proxy | `deploy/nginx.conf` |

原理一样：**拦截 `/api/` 开头的请求，转发到后端端口 3000**。

```javascript
// 开发环境：Vite 自动转发
server: { proxy: { '/api': 'http://localhost:3000' } }
// → axios.get('/api/products') 自动变成 http://localhost:3000/api/products

// 生产环境：Nginx 转发
location /api/ { proxy_pass http://127.0.0.1:3000; }
// → 浏览器请求 https://你的域名/api/products → Nginx → localhost:3000
```

---

## 10. 总结与延伸

### 10.1 核心要点回顾

1. **前后端分离** — 前端负责展示，后端负责数据
2. **HTTP + JSON** — 前后端通过 HTTP 请求传递 JSON 数据
3. **RESTful API** — 用 URL 表示资源，用 HTTP 方法表示动作
4. **ORM（Prisma）** — 用 JavaScript 操作数据库，不用写 SQL
5. **JWT 认证** — 登录后发令牌，后续请求带令牌验证身份
6. **MVC 模式** — Model（Prisma模型）— View（React）— Controller（Express路由）

### 10.2 常见问题

**Q: 前端拿到数据后怎么显示在页面上？**
A: 用 React 的 `useState` 存数据，`useEffect` 在组件加载时发请求拿数据，然后 JSX 模板自动渲染到页面上。

**Q: 怎么知道请求有没有成功？**
A: 打开浏览器开发者工具（F12）→ Network 面板，可以看到每个请求的状态码（200=成功，201=创建成功，401=未登录，500=服务器错误）和返回的数据。

**Q: 前后端代码在同一台电脑上，怎么互不干扰？**
A: 前端跑在 5173 端口，后端跑在 3000 端口。Vite 代理让前端能请求后端（解决跨域问题）。

**Q: 什么是"状态"？**
A: 状态就是会变化的数据。比如购物车里的商品列表，用户添加/删除商品时，状态变了，页面重新渲染。

### 10.3 延伸学习方向

1. **TypeScript** — 给 JavaScript 加类型，减少 bug
2. **React Query / SWR** — 更好的数据请求管理
3. **Zustand / Redux** — 复杂状态管理
4. **Docker** — 标准化部署
5. **CI/CD** — 自动化测试与部署
6. **WebSocket** — 实时通信（比如多人协作）

---

> 本教程配套项目代码位于 `D:\test\abc`，前后端均已启动运行。
> 访问 http://localhost:5173 体验完整功能。
> 登录账号：admin / 123456
