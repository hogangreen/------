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
