import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Descriptions, Table, Card, Spin, Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import api from '../api';

export default function PurchaseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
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
      <Button icon={<ArrowLeftOutlined />} onClick={() => navigate('/purchases')} style={{ marginBottom: 16 }}>返回</Button>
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
