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
  const [supplier, setSupplier] = useState('');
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
    setSupplier('');
    setModalOpen(true);
  };

  const handleCreate = async () => {
    try {
      for (const item of items) {
        if (!item.productId) throw new Error('请选择商品');
        if (!item.quantity || item.quantity <= 0) throw new Error('数量必须大于 0');
      }
      await api.post('/purchases', { supplier, items });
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

      <Modal title="新建进货单" open={modalOpen} onOk={handleCreate} onCancel={() => setModalOpen(false)} width={640}>
        <Form layout="vertical">
          <Form.Item label="供应商">
            <Input value={supplier} onChange={e => setSupplier(e.target.value)} placeholder="可选" />
          </Form.Item>
          <Form.Item label="商品明细">
            <Space direction="vertical" style={{ width: '100%' }}>
              {items.map((item, idx) => (
                <Space key={idx} style={{ width: '100%' }}>
                  <Select style={{ width: 250 }} placeholder="选择商品" options={productOptions}
                    value={item.productId}
                    onChange={v => {
                      const n = [...items];
                      n[idx].productId = v;
                      const p = products.find(x => x.id === v);
                      if (p) n[idx].unitPrice = Number(p.costPrice);
                      setItems(n);
                    }}
                  />
                  <InputNumber min={1} value={item.quantity}
                    onChange={v => { const n = [...items]; n[idx].quantity = v; setItems(n); }}
                  />
                  <InputNumber min={0} precision={2} prefix="¥" value={item.unitPrice}
                    onChange={v => { const n = [...items]; n[idx].unitPrice = v; setItems(n); }}
                  />
                  <Button danger onClick={() => { if (items.length > 1) setItems(items.filter((_, i) => i !== idx)); }}>删除</Button>
                </Space>
              ))}
              <Button onClick={() => setItems([...items, { productId: undefined, quantity: 1, unitPrice: 0 }])}>+ 添加商品</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
