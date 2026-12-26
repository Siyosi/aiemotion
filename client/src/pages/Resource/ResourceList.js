import React, { useEffect, useState } from 'react';
import { Card, Form, Select, Button, Space, Tag, message, Modal, Input, InputNumber, Rate, Row, Col, Avatar, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, PlayCircleOutlined, EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined, HeartOutlined } from '@ant-design/icons';
import { resourceAPI } from '../../utils/api';

const { Option } = Select;

const ResourceListPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 12, total: 0 });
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

      if (values.type) params.type = values.type;
      if (values.emotion) params.emotion = values.emotion;
      if (values.category) params.category = values.category;
      if (values.status) params.status = values.status;

      const res = await resourceAPI.getList(params);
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
        message.error(res.data.message || '获取放松资源失败');
      }
    } catch (error) {
      console.error('获取放松资源失败:', error);
      message.error(error.response?.data?.message || error.message || '获取放松资源失败');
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
      type: record.type,
      title: record.title,
      cover: record.cover,
      url: record.url,
      duration: record.duration,
      emotion: record.emotion,
      category: record.category,
      author: record.author,
      tags: record.tags,
      difficulty: record.difficulty,
      status: record.status,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该资源？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await resourceAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除资源失败:', error);
          message.error(error.response?.data?.message || error.message || '删除资源失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      if (editingRecord) {
        await resourceAPI.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await resourceAPI.create(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存资源失败:', error);
      message.error(error.response?.data?.message || error.message || '保存资源失败');
    } finally {
      setModalLoading(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      music: '#52c41a',
      video: '#1890ff',
      article: '#722ed1',
      guide: '#fa8c16'
    };
    return colors[type] || '#666';
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'music': return '🎵';
      case 'video': return '🎥';
      case 'article': return '📝';
      case 'guide': return '🧭';
      default: return '📁';
    }
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '-';
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ padding: 16, background: '#fff', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="类型" name="type">
            <Select allowClear placeholder="选择资源类型" style={{ width: 160 }}>
              <Option value="music">音乐</Option>
              <Option value="video">视频</Option>
              <Option value="article">文章</Option>
              <Option value="guide">引导</Option>
            </Select>
          </Form.Item>
          <Form.Item label="情绪" name="emotion">
            <Select allowClear placeholder="适合的情绪" style={{ width: 160 }}>
              <Option value="relax">放松</Option>
              <Option value="sleep">助眠</Option>
              <Option value="focus">专注</Option>
              <Option value="stress">减压</Option>
            </Select>
          </Form.Item>
          <Form.Item label="分类" name="category">
            <Select allowClear placeholder="选择分类" style={{ width: 160 }}>
              <Option value="冥想">冥想</Option>
              <Option value="放松">放松</Option>
              <Option value="运动">运动</Option>
            </Select>
          </Form.Item>
          <Form.Item label="状态" name="status">
            <Select allowClear placeholder="选择状态" style={{ width: 160 }}>
              <Option value="published">已发布</Option>
              <Option value="draft">草稿</Option>
              <Option value="offline">已下线</Option>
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
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ background: '#52c41a', borderColor: '#52c41a' }}>
                新增资源
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <div style={{ height: 650, overflowY: 'auto', paddingRight: 4 }}>
        <Row gutter={[16, 16]}>
          {data.map((item) => (
            <Col key={item.id} xs={24} sm={12} md={8} lg={6}>
              <Card
                hoverable
                style={{ borderRadius: 12, overflow: 'hidden', border: `2px solid ${getTypeColor(item.type)}20` }}
                cover={
                  <div style={{ position: 'relative', height: 160, background: `linear-gradient(135deg, ${getTypeColor(item.type)}15, ${getTypeColor(item.type)}05)`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {item.cover ? (
                      <img src={item.cover} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div style={{ fontSize: 48, color: getTypeColor(item.type) }}>
                        {getTypeIcon(item.type)}
                      </div>
                    )}
                    <div style={{ position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)', borderRadius: 12, padding: '4px 8px', color: '#fff', fontSize: 12 }}>
                      {formatDuration(item.duration)}
                    </div>
                    <div style={{ position: 'absolute', bottom: 8, left: 8 }}>
                      <Tag color={getTypeColor(item.type)} style={{ borderRadius: 12, fontSize: 11 }}>
                        {item.type}
                      </Tag>
                    </div>
                  </div>
                }
                actions={[
                  <Button type="text" icon={<EyeOutlined />} style={{ color: getTypeColor(item.type) }}>查看</Button>,
                  <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(item)} style={{ color: '#1890ff' }}>编辑</Button>,
                  <Button type="text" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger>删除</Button>
                ]}
              >
                <div style={{ marginBottom: 8 }}>
                  <h4 style={{ margin: 0, color: getTypeColor(item.type), fontSize: 16, fontWeight: 600 }}>
                    {item.title}
                  </h4>
                </div>
                
                <div style={{ marginBottom: 8, fontSize: 13, color: '#666', lineHeight: 1.4 }}>
                  {item.emotion && (
                    <Tag color="purple" style={{ borderRadius: 8, fontSize: 11, marginBottom: 4 }}>
                      <HeartOutlined style={{ marginRight: 2 }} />
                      {item.emotion}
                    </Tag>
                  )}
                  {item.category && (
                    <Tag style={{ borderRadius: 8, fontSize: 11, marginBottom: 4 }}>
                      {item.category}
                    </Tag>
                  )}
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div style={{ fontSize: 12, color: '#999' }}>
                    {item.author || '匿名'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Rate disabled value={item.rating} style={{ fontSize: 12 }} />
                    <span style={{ fontSize: 11, color: '#999' }}>({item.ratingCount || 0})</span>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#666' }}>
                    <span>
                      <PlayCircleOutlined style={{ marginRight: 2 }} />
                      {item.playCount || 0}
                    </span>
                    <span>
                      <HeartOutlined style={{ marginRight: 2 }} />
                      {item.likeCount || 0}
                    </span>
                  </div>
                  <div>
                    <Tag color={item.status === 'published' ? 'green' : item.status === 'draft' ? 'orange' : 'red'} style={{ borderRadius: 8, fontSize: 10 }}>
                      {item.status === 'published' ? '已发布' : item.status === 'draft' ? '草稿' : '已下线'}
                    </Tag>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
        
        {data.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            <PlayCircleOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>暂无资源数据</div>
          </div>
        )}
        </div>
        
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
        title={editingRecord ? '编辑资源' : '新增资源'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
        width={700}
      >
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="资源类型" name="type" rules={[{ required: true, message: '请选择资源类型' }]}>
            <Select placeholder="选择资源类型" style={{ width: 200 }}>
              <Select.Option value="music">音乐</Select.Option>
              <Select.Option value="video">视频</Select.Option>
              <Select.Option value="article">文章</Select.Option>
              <Select.Option value="guide">引导</Select.Option>
            </Select>
          </Form.Item>
          <Form.Item label="难度" name="difficulty">
            <Select placeholder="选择难度" style={{ width: 200 }}>
              <Select.Option value="beginner">初级</Select.Option>
              <Select.Option value="intermediate">中级</Select.Option>
              <Select.Option value="advanced">高级</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="状态" name="status">
            <Select placeholder="选择状态" style={{ width: 200 }}>
              <Select.Option value="published">已发布</Select.Option>
              <Select.Option value="draft">草稿</Select.Option>
              <Select.Option value="offline">已下线</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="资源标题" name="title" rules={[{ required: true, message: '请输入资源标题' }]}>
            <Input placeholder="请输入资源标题" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="封面图片" name="cover">
            <Input placeholder="请输入封面图片链接" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="资源链接" name="url">
            <Input placeholder="请输入资源文件链接" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="时长(秒)" name="duration">
            <InputNumber min={0} style={{ width: 200 }} placeholder="资源时长" />
          </Form.Item>
          <Form.Item label="适合情绪" name="emotion">
            <Input placeholder="例如：放松、助眠" style={{ width: 200 }} />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="分类" name="category">
            <Input placeholder="例如：冥想、运动" style={{ width: 200 }} />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="作者" name="author">
            <Input placeholder="请输入作者名称" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <Form.Item label="标签" name="tags">
            <Input placeholder="请输入标签，多个标签用逗号分隔" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default ResourceListPage;

