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
