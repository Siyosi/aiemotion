import React, { useEffect, useState } from 'react';
import { Card, List, Form, InputNumber, Button, Space, Tag, message, Pagination, Modal, Input, Switch } from 'antd';
import { SearchOutlined, ReloadOutlined, BookOutlined, HeartOutlined } from '@ant-design/icons';
import { diaryAPI } from '../../utils/api';

const DiaryPage = () => {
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

      const res = await diaryAPI.getList(params);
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
        message.error(res.data.message || '获取日记记录失败');
      }
    } catch (error) {
      console.error('获取日记记录失败:', error);
      message.error(error.response?.data?.message || error.message || '获取日记记录失败');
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
      title: record.title,
      content: record.content,
      emotion: record.emotion,
      mood: record.mood,
      weather: record.weather,
      tags: record.tags,
      isPrivate: record.isPrivate,
      wordCount: record.wordCount,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该日记记录？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await diaryAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除日记记录失败:', error);
          message.error(error.response?.data?.message || error.message || '删除日记记录失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      // 计算字数
      const wordCount = values.content ? values.content.length : 0;
      const payload = { ...values, wordCount };

      if (editingRecord) {
        await diaryAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await diaryAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存日记记录失败:', error);
      message.error(error.response?.data?.message || error.message || '保存日记记录失败');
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
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" onClick={openCreateModal} style={{ background: '#722ed1', borderColor: '#722ed1' }}>
                写日记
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
                      <BookOutlined style={{ color: '#722ed1' }} />
                      <span>{item.title || '(未命名日记)'}</span>
                      {item.emotion && <HeartOutlined style={{ color: '#ff7875' }} />}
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
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>情绪：{item.emotion ? <Tag color="magenta" style={{ borderRadius: 12 }}>{item.emotion}</Tag> : '-'}</span>
                      <span>心情分数：<strong style={{ color: '#722ed1' }}>{item.mood != null ? item.mood : '-'}</strong></span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>天气：{item.weather || '-'}</span>
                      <span>字数：{item.wordCount != null ? item.wordCount : 0}</span>
                    </div>
                    <div>
                      内容：
                      <span style={{ marginLeft: 8, color: '#595959', fontStyle: 'italic' }}>
                        {item.content ? String(item.content).slice(0, 60) + (String(item.content).length > 60 ? '...' : '') : '暂无内容'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>{item.isPrivate ? <Tag color="red">私密</Tag> : <Tag color="green">公开</Tag>}</span>
                      <span style={{ color: '#999', fontSize: '12px' }}>
                        {item.createTime ? new Date(item.createTime).toLocaleDateString() : '-'}
                      </span>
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
        title={editingRecord ? '修改日记' : '写日记'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
        width={700}
      >
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="用户ID" name="userId" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} style={{ width: 200 }} placeholder="请输入用户ID" />
          </Form.Item>
          <Form.Item label="标题" name="title">
            <Input placeholder="请输入日记标题" style={{ width: 200 }} />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="心情分数" name="mood">
            <InputNumber min={1} max={10} style={{ width: 200 }} placeholder="1-10分" />
          </Form.Item>
          <Form.Item label="天气" name="weather">
            <Input placeholder="例如：晴天、阴天、雨天" style={{ width: 200 }} />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="内容" name="content">
            <Input.TextArea rows={6} placeholder="记录你的心情和想法..." />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="情绪" name="emotion">
            <Input placeholder="例如：开心、汮丧、焦虑、平静" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="标签" name="tags">
            <Input placeholder="用逗号分隔，例如：工作,生活,学习" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <Form.Item label="设为私密" name="isPrivate" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default DiaryPage;

