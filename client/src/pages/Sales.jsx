import React, { useState, useEffect } from 'react';
import { Table, Button, Select, InputNumber, Space, Card, Statistic, Row, Col, Radio, message, List, Tag, Input } from 'antd';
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
