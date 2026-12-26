import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Button, Space, Tag, message, Modal, Input, Select, Timeline, Rate, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, ClockCircleOutlined, MessageOutlined, UserOutlined, RobotOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { sessionAPI } from '../../utils/api';

const SessionPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8, total: 0 });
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
      if (values.roleId) params.roleId = values.roleId;

      const res = await sessionAPI.getList(params);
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
        message.error(res.data.message || '获取对话会话失败');
      }
    } catch (error) {
      console.error('获取对话会话失败:', error);
      message.error(error.response?.data?.message || error.message || '获取对话会话失败');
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
      roleId: record.roleId,
      startTime: record.startTime,
      endTime: record.endTime,
      duration: record.duration,
      messageCount: record.messageCount,
      avgEmotion: record.avgEmotion,
      emotionChange: record.emotionChange,
      topics: record.topics,
      satisfaction: record.satisfaction,
      status: record.status,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该对话会话？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await sessionAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除对话会话失败:', error);
          message.error(error.response?.data?.message || error.message || '删除对话会话失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      if (editingRecord) {
        await sessionAPI.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await sessionAPI.create(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存对话会话失败:', error);
      message.error(error.response?.data?.message || error.message || '保存对话会话失败');
    } finally {
      setModalLoading(false);
    }
  };

  const getStatusColor = (status) => {
    return status === 'ended' ? '#52c41a' : '#1890ff';
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '-';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}小时${minutes}分钟`;
    return `${minutes}分钟`;
  };

  return (
    <div style={{ padding: 16, background: '#fff', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="用户ID" name="userId">
            <InputNumber min={1} placeholder="输入用户ID" style={{ width: 160 }} />
          </Form.Item>
          <Form.Item label="角色ID" name="roleId">
            <InputNumber min={1} placeholder="输入角色ID" style={{ width: 160 }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" onClick={openCreateModal} style={{ background: '#1890ff', borderColor: '#1890ff' }}>
                新增会话
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px' }}>
          <Timeline mode="left">
            {data.map((item, index) => (
              <Timeline.Item
                key={item.id}
                dot={<ClockCircleOutlined style={{ fontSize: 16, color: getStatusColor(item.status) }} />}
                color={getStatusColor(item.status)}
              >
                <Card
                  size="small"
                  style={{ marginBottom: 16, borderRadius: 8, border: `1px solid ${getStatusColor(item.status)}30` }}
                  title={
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Space>
                        <MessageOutlined style={{ color: getStatusColor(item.status) }} />
                        <span style={{ color: getStatusColor(item.status), fontWeight: 600 }}>会话 #{item.id}</span>
                        <Tag color={getStatusColor(item.status)} style={{ borderRadius: 12 }}>
                          {item.status === 'ended' ? '已结束' : '进行中'}
                        </Tag>
                      </Space>
                      <Space>
                        <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEditModal(item)} style={{ color: '#1890ff' }}>编辑</Button>
                        <Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger>删除</Button>
                      </Space>
                    </div>
                  }
                >
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16 }}>
                    <div style={{ flex: '1 1 300px' }}>
                      <div style={{ marginBottom: 12 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ color: '#666', fontSize: 14 }}>
                            <UserOutlined style={{ marginRight: 4 }} />
                            用户ID: {item.userId}
                          </span>
                          <span style={{ color: '#666', fontSize: 14 }}>
                            <RobotOutlined style={{ marginRight: 4 }} />
                            角色ID: {item.roleId}
                          </span>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                          <span style={{ fontSize: 14 }}>
                            开始: {item.startTime ? new Date(item.startTime).toLocaleString() : '-'}
                          </span>
                          <span style={{ fontSize: 14 }}>
                            结束: {item.endTime ? new Date(item.endTime).toLocaleString() : '未结束'}
                          </span>
                        </div>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: 14 }}>
                            时长: <strong style={{ color: getStatusColor(item.status) }}>{formatDuration(item.duration)}</strong>
                          </span>
                          <span style={{ fontSize: 14 }}>
                            消息数: <strong style={{ color: getStatusColor(item.status) }}>{item.messageCount || 0}</strong>
                          </span>
                        </div>
                      </div>
                      
                      {item.topics && (
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ color: '#666', fontSize: 12, marginBottom: 4 }}>话题</div>
                          <div style={{ fontSize: 14, color: '#595959' }}>
                            {String(item.topics).slice(0, 80) + (String(item.topics).length > 80 ? '...' : '')}
                          </div>
                        </div>
                      )}
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                          {item.avgEmotion && (
                            <Tag color="blue" style={{ borderRadius: 12 }}>{item.avgEmotion}</Tag>
                          )}
                          {item.emotionChange && (
                            <span style={{ fontSize: 12, color: '#999', marginLeft: 8 }}>{item.emotionChange}</span>
                          )}
                        </div>
                        <div>
                          {item.satisfaction && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <span style={{ fontSize: 12, color: '#666' }}>满意度:</span>
                              <Rate disabled value={item.satisfaction} style={{ fontSize: 12 }} />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              </Timeline.Item>
            ))}
          </Timeline>
        </div>
        
        {data.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            <MessageOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>暂无对话会话数据</div>
          </div>
        )}
        
        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 8, marginTop: 8, textAlign: 'right' }}>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            showSizeChanger
            showQuickJumper
            showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`}
            onChange={handlePageChange}
          />
        </div>
      </Card>

      <Modal
        open={modalVisible}
        title={editingRecord ? '编辑对话会话' : '新增对话会话'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
        width={600}
      >
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item label="用户ID" name="userId" rules={[{ required: true, message: '请输入用户ID' }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入用户ID" />
            </Form.Item>
            <Form.Item label="角色ID" name="roleId" rules={[{ required: true, message: '请输入角色ID' }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入角色ID" />
            </Form.Item>
          </div>
          
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item label="消息数" name="messageCount" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} placeholder="消息数量" />
            </Form.Item>
            <Form.Item label="时长(秒)" name="duration" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} placeholder="会话时长" />
            </Form.Item>
          </div>
          
          <Form.Item label="平均情绪" name="avgEmotion">
            <Input placeholder="例如：平静、开心、焦虑" />
          </Form.Item>
          
          <Form.Item label="情绪变化" name="emotionChange">
            <Input placeholder="例如：改善、稳定、下降" />
          </Form.Item>
          
          <Form.Item label="话题" name="topics">
            <Input.TextArea rows={3} placeholder="请输入会话话题" />
          </Form.Item>
          
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item label="满意度" name="satisfaction" style={{ flex: 1 }}>
              <Select placeholder="选择满意度">
                <Select.Option value={1}>1星 - 非常不满意</Select.Option>
                <Select.Option value={2}>2星 - 不满意</Select.Option>
                <Select.Option value={3}>3星 - 一般</Select.Option>
                <Select.Option value={4}>4星 - 满意</Select.Option>
                <Select.Option value={5}>5星 - 非常满意</Select.Option>
              </Select>
            </Form.Item>
            <Form.Item label="状态" name="status" style={{ flex: 1 }}>
              <Select placeholder="选择状态">
                <Select.Option value="ongoing">进行中</Select.Option>
                <Select.Option value="ended">已结束</Select.Option>
              </Select>
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default SessionPage;

