# 服装进销存系统 — 设计规格

## 1. 概述

服装零售店进销存管理系统，两人使用（不分角色），部署于阿里云 ECS，通过浏览器访问。

## 2. 技术栈

| 层级 | 技术选型 |
|---|---|
| 前端 | React 18 + Vite + Ant Design 5 + React Router 6 |
| 后端 | Node.js + Express + Prisma ORM |
| 数据库 | MySQL 8 |
| 部署 | 阿里云 ECS + Nginx 反向代理 |

## 3. 数据模型

### 3.1 商品 (Product)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| code | String(50) UNIQUE | 款号 |
| name | String(100) | 商品名称 |
| brand | String(50) | 品牌 |
| category | String(50) | 分类 |
| costPrice | Decimal(10,2) | 进货价 |
| retailPrice | Decimal(10,2) | 零售价 |
| stock | Int | 当前库存量，默认 0 |
| alertStock | Int | 库存预警阈值，默认 5 |
| createdAt | DateTime | 创建时间 |
| updatedAt | DateTime | 更新时间 |

商品不分颜色尺码，一个款号一条记录。

### 3.2 进货单 (PurchaseOrder)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| supplier | String(100) | 供应商名称 |
| totalAmount | Decimal(10,2) | 总金额 |
| date | DateTime | 进货日期 |
| remark | String(500) | 备注 |
| createdAt | DateTime | 创建时间 |

### 3.3 进货明细 (PurchaseItem)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| purchaseOrderId | Int FK | 关联进货单 |
| productId | Int FK | 关联商品 |
| quantity | Int | 数量 |
| unitPrice | Decimal(10,2) | 单价 |

### 3.4 销售单 (SaleOrder)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| totalAmount | Decimal(10,2) | 总金额 |
| paymentMethod | Enum | 收款方式：CASH / WECHAT / ALIPAY |
| date | DateTime | 销售日期 |
| remark | String(500) | 备注 |
| createdAt | DateTime | 创建时间 |

### 3.5 销售明细 (SaleItem)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| saleOrderId | Int FK | 关联销售单 |
| productId | Int FK | 关联商品 |
| quantity | Int | 数量 |
| unitPrice | Decimal(10,2) | 单价（销售时的零售价） |

### 3.6 库存变动日志 (InventoryLog)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| productId | Int FK | 关联商品 |
| change | Int | 变动数量（正=入库，负=出库） |
| stockAfter | Int | 变动后库存量 |
| type | Enum | 类型：PURCHASE / SALE / ADJUSTMENT |
| referenceId | Int | 关联单号（进货单ID/销售单ID） |
| createdAt | DateTime | 变动时间 |

### 3.7 用户 (User)

| 字段 | 类型 | 说明 |
|---|---|---|
| id | Int PK | 自增主键 |
| username | String(50) UNIQUE | 登录账号 |
| password | String(255) | 密码（bcrypt 哈希） |
| displayName | String(50) | 显示名称 |
| createdAt | DateTime | 创建时间 |

## 4. API 设计

RESTful 风格，JSON 请求/响应，统一前缀 `/api`。

### 4.1 认证

```
POST /api/auth/login       # 登录，返回 JWT token
GET  /api/auth/me          # 获取当前用户信息
```

### 4.2 商品

```
GET    /api/products          # 列表（分页+搜索款号/名称）
GET    /api/products/:id      # 详情
POST   /api/products          # 新增
PUT    /api/products/:id      # 编辑
DELETE /api/products/:id      # 删除
```

### 4.3 进货

```
GET    /api/purchases          # 进货单列表
POST   /api/purchases          # 创建进货单（含明细，自动增库存）
GET    /api/purchases/:id      # 详情
```

### 4.4 销售

```
GET    /api/sales              # 销售单列表
POST   /api/sales              # 创建销售单（含明细，自动扣库存）
GET    /api/sales/:id          # 详情
DELETE /api/sales/:id          # 删除（恢复库存）
```

### 4.5 库存

```
GET    /api/inventory/logs     # 库存变动流水（分页+商品筛选）
GET    /api/inventory/alerts   # 库存预警商品列表
```

### 4.6 报表

```
GET /api/reports/sales/daily   # 日报表（日期范围）
GET /api/reports/sales/monthly # 月报表（年份）
GET /api/reports/profit        # 利润统计（日期范围）
```

## 5. 前端页面结构

左侧导航 + 右侧内容区布局（Ant Design Layout）。

| 路由 | 页面 | 功能 |
|---|---|---|
| `/login` | 登录页 | 账号密码登录 |
| `/products` | 商品管理 | 表格列表 + 搜索 + 新增/编辑弹窗 |
| `/purchases` | 进货管理 | 进货单列表 + 新建进货单（选商品填数量） |
| `/purchases/:id` | 进货单详情 | 查看明细 |
| `/sales` | 销售收银 | 快速收银面板 + 历史销售单 |
| `/sales/:id` | 销售单详情 | 查看明细 |
| `/inventory` | 库存管理 | 库存一览 + 预警标识 + 变动流水 |
| `/reports` | 报表统计 | 日报/月报/利润分析 |
| `/settings` | 系统设置 | 用户管理、分类管理 |

### 5.1 销售收银流程

1. 搜索/选择商品 → 添加到购物车
2. 输入数量，确认金额
3. 选择收款方式（现金/微信/支付宝）
4. 提交 → 自动生成销售单并扣减库存
5. 展示销售结果（可打印小票）

### 5.2 进货流程

1. 点击「新建进货单」
2. 填写供应商信息
3. 选择商品、输入数量和进货单价
4. 提交 → 自动生成进货单并增加库存

## 6. 项目目录结构

```
/
├── server/                  # 后端
│   ├── prisma/
│   │   └── schema.prisma    # 数据模型定义
│   ├── src/
│   │   ├── routes/          # 路由处理
│   │   ├── middleware/      # 认证中间件
│   │   └── index.js         # 入口
│   ├── package.json
│   └── .env                 # 数据库连接串
├── client/                  # 前端
│   ├── src/
│   │   ├── pages/           # 页面组件
│   │   ├── components/      # 共享组件
│   │   ├── api/             # API 调用封装
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
└── docs/                    # 文档
    └── superpowers/specs/
```

## 7. 部署架构

```
用户 → 域名 → Nginx (80/443) → React 静态文件 (/client/dist)
                            → /api 反向代理 → Node.js (3000) → MySQL
```

Nginx 配置要点：
- 根路径 `/` 指向 React 构建产物
- `/api` 前缀反向代理到 localhost:3000
- 配置 SSL（Let's Encrypt 免费证书）
