import React, { useEffect, useState } from 'react';
import { Card, List, Form, InputNumber, Select, Button, Space, Tag, message, Modal, Input, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, BellOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { reminderAPI } from '../../utils/api';

const { Option } = Select;

const ReminderPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalForm] = Form.useForm();

  const loadData = async (extraParams = {}) => {
    try {
      setLoading(true);
      const values = form.getFieldsValue();

      const params = {
        page: pagination.current,
        pageSize: pagination.pageSize,
        ...extraParams,
      };

      if (values.userId) params.userId = values.userId;
      if (values.type) params.type = values.type;
      if (values.status) params.status = values.status;

      const res = await reminderAPI.getList(params);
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
        message.error(res.data.message || '获取提醒任务失败');
      }
    } catch (error) {
      console.error('获取提醒任务失败:', error);
      message.error(error.response?.data?.message || error.message || '获取提醒任务失败');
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

  const handlePageChange = (page, pageSize) => {
    setPagination(prev => ({ ...prev, current: page, pageSize }));
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    modalForm.resetFields();
    setModalVisible(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    modalForm.setFieldsValue({
      userId: record.userId,
      type: record.type,
      title: record.title,
      content: record.content,
      frequency: record.frequency,
      remindTime: record.remindTime,
      status: record.status,
      completeTimes: record.completeTimes,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该提醒任务？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await reminderAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除提醒任务失败:', error);
          message.error(error.response?.data?.message || error.message || '删除提醒任务失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      if (editingRecord) {
        await reminderAPI.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await reminderAPI.create(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存提醒任务失败:', error);
      message.error(error.response?.data?.message || error.message || '保存提醒任务失败');
    } finally {
      setModalLoading(false);
    }
  };


  return (
    <div style={{ padding: 16, background: '#fff', minHeight: '100vh' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="用户ID" name="userId">
            <InputNumber min={1} placeholder="输入用户ID" style={{ width: 160 }} />
          </Form.Item>
          <Form.Item label="类型" name="type">
            <Select allowClear placeholder="选择提醒类型" style={{ width: 200 }}>
              <Option value="checkin">签到</Option>
              <Option value="exercise">运动</Option>
              <Option value="sleep">睡眠</Option>
              <Option value="medication">用药</Option>
            </Select>
          </Form.Item>
          <Form.Item label="状态" name="status">
            <Select allowClear placeholder="选择状态" style={{ width: 180 }}>
              <Option value="active">进行中</Option>
              <Option value="completed">已完成</Option>
              <Option value="cancelled">已取消</Option>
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
              <Button type="primary" onClick={openCreateModal} style={{ background: '#fa8c16', borderColor: '#fa8c16' }}>
                新增提醒
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false}>
        <div style={{ height: 700, overflowY: 'auto' }}>
          <List
            loading={loading}
            dataSource={data}
            grid={{ gutter: 16, column: 2 }}
            renderItem={(item) => (
              <List.Item key={item.id}>
                <Card
                  bordered
                  title={
                    <Space size={12}>
                      <BellOutlined style={{ color: '#fa8c16' }} />
                      <span>{item.title || '提醒任务'}</span>
                      {item.status === 'active' && <ClockCircleOutlined style={{ color: '#52c41a' }} />}
                    </Space>
                  }
                  extra={
                    <Space>
                      <Button type="link" onClick={() => openEditModal(item)} style={{ color: '#1890ff' }}>修改</Button>
                      <Button type="link" danger onClick={() => handleDelete(item)}>删除</Button>
                    </Space>
                  }
                  style={{ height: '100%', borderRadius: 8, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}
                >
                  <Space direction="vertical" size={8} style={{ width: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ color: '#666' }}>ID: {item.id}</span>
                      <span style={{ color: '#666' }}>用户ID: {item.userId}</span>
                    </div>
                    {item.type && (
                      <div>
                        类型：<Tag color="processing" style={{ borderRadius: 12 }}>{item.type}</Tag>
                      </div>
                    )}
                    <div>
                      内容：
                      <span style={{ marginLeft: 8, color: '#595959' }}>
                        {item.content ? String(item.content).slice(0, 50) + (String(item.content).length > 50 ? '...' : '') : '-'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>频率：{item.frequency || '-'}</span>
                      <span>提醒时间：{item.remindTime || '-'}</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>
                        状态：
                        <Tag color={item.status === 'active' ? 'success' : item.status === 'completed' ? 'processing' : 'default'} style={{ borderRadius: 12 }}>
                          {item.status === 'active' ? '进行中' : item.status === 'completed' ? '已完成' : item.status || '未知'}
                        </Tag>
                      </span>
                      <span style={{ color: '#999', fontSize: '12px' }}>
                        完成 {item.completeTimes || 0} 次
                      </span>
                    </div>
                    <div style={{ color: '#999', fontSize: '12px', textAlign: 'right' }}>
                      {item.createTime ? new Date(item.createTime).toLocaleDateString() : '-'}
                    </div>
                  </Space>
                </Card>
              </List.Item>
            )}
          />
        </div>
        <Pagination
          style={{ marginTop: 16, textAlign: 'right' }}
          current={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          showSizeChanger
          showQuickJumper
          showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`}
          onChange={handlePageChange}
        />
      </Card>

      <Modal
        open={modalVisible}
        title={editingRecord ? '修改提醒任务' : '新增提醒任务'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
        width={600}
      >
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="用户ID" name="userId" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} style={{ width: 200 }} placeholder="请输入用户ID" />
          </Form.Item>
          <Form.Item label="标题" name="title" rules={[{ required: true, message: '请输入标题' }]}>
            <Input placeholder="请输入提醒标题" style={{ width: 200 }} />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="类型" name="type">
            <Select placeholder="选择提醒类型" style={{ width: 200 }}>
              <Select.Option value="checkin">签到提醒</Select.Option>
              <Select.Option value="exercise">运动提醒</Select.Option>
              <Select.Option value="water">喝水提醒</Select.Option>
              <Select.Option value="medication">用药提醒</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="状态" name="status">
            <Select placeholder="选择状态" style={{ width: 200 }}>
              <Select.Option value="active">进行中</Select.Option>
              <Select.Option value="completed">已完成</Select.Option>
              <Select.Option value="cancelled">已取消</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="内容" name="content">
            <Input.TextArea rows={3} placeholder="请输入提醒内容" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="频率" name="frequency">
            <Input placeholder="例如：每日、每周、每月" style={{ width: 200 }} />
          </Form.Item>
          <Form.Item label="提醒时间" name="remindTime">
            <Input placeholder="例如：08:00、晚上9点" style={{ width: 200 }} />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16 }}>
          <Form.Item label="完成次数" name="completeTimes">
            <InputNumber min={0} style={{ width: 200 }} placeholder="已完成次数" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ReminderPage;

