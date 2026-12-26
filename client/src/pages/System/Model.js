import React, { useEffect, useState } from 'react';
import { Card, Table, Form, Select, Button, Space, Tag, message } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { modelAPI } from '../../utils/api';

const { Option } = Select;

const ModelPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  const loadData = async (extraParams = {}) => {
    try {
      setLoading(true);
      const values = form.getFieldsValue();

      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        ...extraParams,
      };

      if (values.type) params.type = values.type;
      if (values.status) params.status = values.status;

      const res = await modelAPI.getList(params);
      if (res.data.success) {
        const list = res.data.data.list || [];
        const p = res.data.data.pagination || {};
        setData(list);
        setPagination(prev => ({
          ...prev,
          current: p.current || params.page,
          pageSize: p.pageSize || params.pageSize,
          total: p.total || list.length,
        }));
      } else {
        message.error(res.data.message || '获取模型配置失败');
      }
    } catch (error) {
      console.error('获取模型配置失败:', error);
      message.error(error.response?.data?.message || error.message || '获取模型配置失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pagination.current, pagination.pageSize]);

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, current: 1 }));
    loadData({ page: 1 });
  };

  const handleReset = () => {
    form.resetFields();
    setPagination(prev => ({ ...prev, current: 1 }));
    loadData({ page: 1 });
  };

  const handleTableChange = (pager) => {
    setPagination(prev => ({ ...prev, current: pager.current, pageSize: pager.pageSize }));
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 70, align: 'center' },
    { title: '模型名称', dataIndex: 'name', width: 180, ellipsis: true },
    {
      title: '类型',
      dataIndex: 'type',
      width: 120,
      render: (v) => v ? <Tag color="blue">{v}</Tag> : '-',
    },
    { title: '版本', dataIndex: 'version', width: 100 },
    {
      title: 'API 地址',
      dataIndex: 'apiUrl',
      width: 260,
      ellipsis: true,
    },
    { title: '准确率(%)', dataIndex: 'accuracy', width: 120 },
    { title: '平均响应(ms)', dataIndex: 'responseTime', width: 140 },
    { title: '调用次数', dataIndex: 'requestCount', width: 120 },
    { title: '错误次数', dataIndex: 'errorCount', width: 120 },
    {
      title: '状态',
      dataIndex: 'status',
      width: 120,
      render: (v) => {
        const color = v === 'active' ? 'green' : v === 'testing' ? 'orange' : 'red';
        return v ? <Tag color={color}>{v}</Tag> : '-';
      },
    },
    {
      title: '备注',
      dataIndex: 'description',
      width: 260,
      ellipsis: true,
    },
  ];

  return (
    <div style={{ padding: 16, background: '#fff', minHeight: '100vh' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="类型" name="type">
            <Select allowClear placeholder="选择模型类型" style={{ width: 180 }}>
              <Option value="emotion">情绪模型</Option>
              <Option value="text">文本模型</Option>
              <Option value="voice">语音模型</Option>
              <Option value="face">人脸模型</Option>
            </Select>
          </Form.Item>
          <Form.Item label="状态" name="status">
            <Select allowClear placeholder="选择状态" style={{ width: 180 }}>
              <Option value="active">启用</Option>
              <Option value="testing">测试中</Option>
              <Option value="deprecated">停用</Option>
            </Select>
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false}>
        <Table
          rowKey="id"
          loading={loading}
          columns={columns}
          dataSource={data}
          onChange={handleTableChange}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default ModelPage;

