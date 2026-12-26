import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Button, Space, Tag, message as antdMessage, Modal, Input, Select, Avatar, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, UserOutlined, RobotOutlined, HeartOutlined, LikeOutlined, EditOutlined, DeleteOutlined, MessageOutlined } from '@ant-design/icons';
import { messageAPI } from '../../utils/api';

const MessagePage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 15, total: 0 });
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

      if (values.sessionId) params.sessionId = values.sessionId;

      const res = await messageAPI.getList(params);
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
        antdMessage.error(res.data.message || '获取对话消息失败');
      }
    } catch (error) {
      console.error('获取对话消息失败:', error);
      antdMessage.error(error.response?.data?.message || error.message || '获取对话消息失败');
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
      sessionId: record.sessionId,
      sender: record.sender,
      content: record.content,
      emotion: record.emotion,
      replyTo: record.replyTo,
      mediaUrl: record.mediaUrl,
      readStatus: record.readStatus,
      likeCount: record.likeCount,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该消息？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await messageAPI.delete(record.id);
          antdMessage.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除消息失败:', error);
          antdMessage.error(error.response?.data?.message || error.message || '删除消息失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      if (editingRecord) {
        await messageAPI.update(editingRecord.id, values);
        antdMessage.success('更新成功');
      } else {
        await messageAPI.create(values);
        antdMessage.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存消息失败:', error);
      antdMessage.error(error.response?.data?.message || error.message || '保存消息失败');
    } finally {
      setModalLoading(false);
    }
  };


  return (
    <div style={{ padding: 16, background: '#fff', minHeight: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="会话ID" name="sessionId">
            <InputNumber min={1} placeholder="输入会话ID" style={{ width: 180 }} />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" onClick={openCreateModal} style={{ background: '#722ed1', borderColor: '#722ed1' }}>
                新增消息
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false} style={{ marginTop: 8 }}>
        <div style={{ maxHeight: 650, overflowY: 'auto', padding: '16px 0', background: '#f8f9fa' }}>
          {data.map((item) => {
            const isUser = item.sender === 'user';
            return (
              <div key={item.id} style={{ marginBottom: 16, display: 'flex', justifyContent: isUser ? 'flex-end' : 'flex-start', paddingLeft: 16, paddingRight: 16 }}>
                <div style={{ maxWidth: '70%', display: 'flex', alignItems: 'flex-start', gap: 8, flexDirection: isUser ? 'row-reverse' : 'row' }}>
                  <Avatar
                    size={40}
                    style={{ backgroundColor: isUser ? '#1890ff' : '#52c41a', flexShrink: 0 }}
                    icon={isUser ? <UserOutlined /> : <RobotOutlined />}
                  />
                  
                  <div style={{ position: 'relative' }}>
                    <div
                      style={{
                        padding: '12px 16px',
                        borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                        backgroundColor: isUser ? '#1890ff' : '#fff',
                        color: isUser ? '#fff' : '#333',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                        position: 'relative',
                        wordBreak: 'break-word',
                        lineHeight: 1.4
                      }}
                    >
                      <div style={{ fontSize: 16, marginBottom: item.emotion || item.mediaUrl ? 8 : 0 }}>
                        {item.content}
                      </div>
                      
                      {item.emotion && (
                        <div style={{ marginBottom: 4 }}>
                          <Tag color="purple" style={{ borderRadius: 12, fontSize: 12 }}>
                            <HeartOutlined style={{ marginRight: 4 }} />
                            {item.emotion}
                          </Tag>
                        </div>
                      )}
                      
                      {item.mediaUrl && (
                        <div style={{ fontSize: 12, color: isUser ? '#e6f7ff' : '#999', marginTop: 4 }}>
                          📎 多媒体内容
                        </div>
                      )}
                      
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8, fontSize: 12, color: isUser ? '#e6f7ff' : '#999' }}>
                        <div>
                          {item.sendTime ? new Date(item.sendTime).toLocaleString() : '-'}
                          {item.replyTo && <span style={{ marginLeft: 8 }}>回复 #{item.replyTo}</span>}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          {item.likeCount > 0 && (
                            <span>
                              <LikeOutlined style={{ marginRight: 2 }} />
                              {item.likeCount}
                            </span>
                          )}
                          {!item.readStatus && !isUser && (
                            <span style={{ color: '#ff4d4f' }}>• 未读</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div style={{ position: 'absolute', top: -8, right: isUser ? 'auto' : -8, left: isUser ? -8 : 'auto', display: 'flex', gap: 4 }}>
                      <Button
                        type="text"
                        size="small"
                        icon={<EditOutlined />}
                        onClick={() => openEditModal(item)}
                        style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 12, fontSize: 12, height: 24, width: 24 }}
                      />
                      <Button
                        type="text"
                        size="small"
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(item)}
                        danger
                        style={{ backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 12, fontSize: 12, height: 24, width: 24 }}
                      />
                    </div>
                  </div>
                </div>
                
                <div style={{ fontSize: 12, color: '#999', marginTop: 4, textAlign: isUser ? 'right' : 'left', minWidth: 100 }}>
                  会话 #{item.sessionId}
                </div>
              </div>
            );
          })}
        </div>
        
        {data.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            <MessageOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>暂无消息数据</div>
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
        title={editingRecord ? '编辑消息' : '新增消息'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
        width={600}
      >
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item label="会话ID" name="sessionId" rules={[{ required: true, message: '请输入会话ID' }]} style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入会话ID" />
            </Form.Item>
            <Form.Item label="发送方" name="sender" rules={[{ required: true, message: '请选择发送方' }]} style={{ flex: 1 }}>
              <Select placeholder="选择发送方">
                <Select.Option value="user">用户</Select.Option>
                <Select.Option value="ai">AI助手</Select.Option>
              </Select>
            </Form.Item>
          </div>
          
          <Form.Item label="消息内容" name="content" rules={[{ required: true, message: '请输入消息内容' }]}>
            <Input.TextArea rows={4} placeholder="请输入消息内容" />
          </Form.Item>
          
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item label="识别情绪" name="emotion" style={{ flex: 1 }}>
              <Input placeholder="例如：开心、焦虑、平静" />
            </Form.Item>
            <Form.Item label="回复消息ID" name="replyTo" style={{ flex: 1 }}>
              <InputNumber min={1} style={{ width: '100%' }} placeholder="回复的消息ID" />
            </Form.Item>
          </div>
          
          <Form.Item label="多媒体链接" name="mediaUrl">
            <Input placeholder="请输入多媒体文件链接" />
          </Form.Item>
          
          <div style={{ display: 'flex', gap: 16 }}>
            <Form.Item label="点赞数" name="likeCount" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} placeholder="点赞数量" />
            </Form.Item>
            <Form.Item label="是否已读" name="readStatus" valuePropName="checked" style={{ flex: 1 }}>
              <Select placeholder="选择读取状态">
                <Select.Option value={true}>已读</Select.Option>
                <Select.Option value={false}>未读</Select.Option>
              </Select>
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default MessagePage;

