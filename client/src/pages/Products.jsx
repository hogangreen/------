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
