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
