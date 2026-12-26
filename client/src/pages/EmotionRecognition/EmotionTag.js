import React, { useEffect, useState } from 'react';
import { Card, Tag, Switch, message, Button, Space, Modal, Form, Input, InputNumber, Select, Row, Col, Statistic, Progress, Tooltip, Avatar } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, TagOutlined, FireOutlined, EyeOutlined, BarChartOutlined, PieChartOutlined, TrophyOutlined } from '@ant-design/icons';
import { emotionTagAPI } from '../../utils/api';

const EmotionTagPage = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [stats, setStats] = useState({ totalTags: 0, activeTags: 0, totalUseCount: 0, categories: {} });
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalForm] = Form.useForm();

  const loadData = async () => {
    try {
      setLoading(true);
      const [listRes, statsRes] = await Promise.all([
        emotionTagAPI.getList(),
        emotionTagAPI.getStats()
      ]);
      
      if (listRes.data.success) {
        setData(listRes.data.data || []);
      } else {
        message.error(listRes.data.message || '获取情绪标签失败');
      }
      
      if (statsRes.data.success) {
        setStats(statsRes.data.data || {});
      }
    } catch (error) {
      console.error('获取情绪标签失败:', error);
      message.error(error.response?.data?.message || error.message || '获取情绪标签失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreateModal = () => {
    setEditingRecord(null);
    modalForm.resetFields();
    setModalVisible(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    modalForm.setFieldsValue({
      name: record.name,
      category: record.category,
      color: record.color,
      icon: record.icon,
      description: record.description,
      isActive: !!record.isActive,
      sortOrder: record.sortOrder,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该情绪标签？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await emotionTagAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除情绪标签失败:', error);
          message.error(error.response?.data?.message || error.message || '删除情绪标签失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      const payload = {
        ...values,
        isActive: values.isActive != null ? values.isActive : true,
      };

      if (editingRecord) {
        await emotionTagAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await emotionTagAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存情绪标签失败:', error);
      message.error(error.response?.data?.message || error.message || '保存情绪标签失败');
    } finally {
      setModalLoading(false);
    }
  };

  const getTagSize = (useCount) => {
    const maxCount = Math.max(...data.map(item => item.useCount || 0));
    const minSize = 14;
    const maxSize = 32;
    const ratio = maxCount > 0 ? (useCount || 0) / maxCount : 0;
    return minSize + (maxSize - minSize) * ratio;
  };
  
  const getFilteredData = () => {
    if (selectedCategory === 'all') return data;
    return data.filter(item => item.category === selectedCategory);
  };
  
  const getCategories = () => {
    const categories = [...new Set(data.map(item => item.category).filter(Boolean))];
    return ['all', ...categories];
  };

  return (
    <div style={{ padding: 16, background: '#f5f5f5', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Row gutter={16} style={{ marginBottom: 12 }}>
        <Col span={6}><Card size="small"><Statistic title="标签总数" value={stats.totalTags || data.length} prefix={<TagOutlined />} valueStyle={{ fontSize: 20 }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="活跃标签" value={stats.activeTags || data.filter(item => item.isActive).length} prefix={<FireOutlined />} valueStyle={{ fontSize: 20 }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="总使用次数" value={stats.totalUseCount || data.reduce((sum, item) => sum + (item.useCount || 0), 0)} prefix={<BarChartOutlined />} valueStyle={{ fontSize: 20 }} /></Card></Col>
        <Col span={6}><Card size="small"><Statistic title="分类数量" value={getCategories().length - 1} prefix={<PieChartOutlined />} valueStyle={{ fontSize: 20 }} /></Card></Col>
      </Row>
      
      <Row gutter={16} style={{ marginBottom: 12 }}>
        <Col span={18}>
          <Card bordered={false} title={<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span><TagOutlined style={{ marginRight: 8 }} />情绪标签云</span><Space>{getCategories().map(cat => <Button key={cat} size="small" type={selectedCategory === cat ? 'primary' : 'default'} onClick={() => setSelectedCategory(cat)} style={{ borderRadius: 12 }}>{cat === 'all' ? '全部' : cat}</Button>)}</Space></div>} style={{ height: 260 }}>
            <div style={{ height: 180, overflowY: 'auto', padding: 16, textAlign: 'center', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
              {getFilteredData().map((item) => (
                <Tooltip key={item.id} title={`${item.description || item.name} - 使用${item.useCount || 0}次`}>
                  <Tag color={item.color || '#1890ff'} style={{ fontSize: `${getTagSize(item.useCount)}px`, padding: '8px 16px', borderRadius: 20, cursor: 'pointer', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', margin: 4, opacity: item.isActive ? 1 : 0.5 }} onClick={() => openEditModal(item)}>
                    {item.name}
                  </Tag>
                </Tooltip>
              ))}
              {getFilteredData().length === 0 && <div style={{ color: '#999', fontSize: 16 }}>暂无标签数据</div>}
            </div>
          </Card>
        </Col>
        <Col span={6}>
          <Card bordered={false} title={<span><TrophyOutlined style={{ marginRight: 8 }} />热门标签</span>} style={{ height: 260 }}>
            <div style={{ height: 180, overflowY: 'auto' }}>
              {data.sort((a, b) => (b.useCount || 0) - (a.useCount || 0)).slice(0, 10).map((item, index) => (
                <div key={item.id} style={{ display: 'flex', alignItems: 'center', marginBottom: 12, padding: 8, borderRadius: 8, background: index < 3 ? '#fff7e6' : '#f9f9f9' }}>
                  <Avatar size={24} style={{ backgroundColor: item.color || '#1890ff', fontSize: 12, marginRight: 8 }}>{index + 1}</Avatar>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>{item.name}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>{item.useCount || 0} 次使用</div>
                  </div>
                  <Progress type="circle" percent={Math.round(((item.useCount || 0) / Math.max(...data.map(d => d.useCount || 0))) * 100)} width={30} strokeColor={item.color || '#1890ff'} />
                </div>
              ))}
            </div>
          </Card>
        </Col>
      </Row>
      
      <Card bordered={false} style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 16, fontWeight: 600 }}><TagOutlined style={{ marginRight: 8 }} />标签管理</div>
          <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ background: '#52c41a', borderColor: '#52c41a', borderRadius: 8 }}>新增标签</Button>
        </div>
        <div style={{ height: 480, overflowY: 'auto' }}>
          <Row gutter={[16, 16]}>
            {data.map((item) => (
              <Col key={item.id} xs={24} sm={12} md={8} lg={6}>
                <Card size="small" hoverable style={{ borderRadius: 12, border: `2px solid ${item.color || '#1890ff'}30`, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <Tag color={item.color || '#1890ff'} style={{ borderRadius: 12, fontSize: 14, padding: '4px 12px' }}>{item.name}</Tag>
                    <Switch checked={!!item.isActive} size="small" disabled />
                  </div>
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>分类</div>
                    <div style={{ fontSize: 14, color: '#262626' }}>{item.category || '-'}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ fontSize: 12, color: '#666' }}>使用次数</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: item.color || '#1890ff' }}>{item.useCount || 0}</div>
                  </div>
                  {item.description && <div style={{ fontSize: 12, color: '#999', marginBottom: 8, lineHeight: 1.4 }}>{item.description.length > 30 ? `${item.description.slice(0, 30)}...` : item.description}</div>}
                  <div style={{ display: 'flex', justifyContent: 'center', gap: 8 }}>
                    <Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEditModal(item)} style={{ color: '#1890ff' }}>编辑</Button>
                    <Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger>删除</Button>
                  </div>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
      </Card>

      <Modal open={modalVisible} title={editingRecord ? '编辑情绪标签' : '创建新标签'} onOk={handleModalOk} onCancel={() => setModalVisible(false)} confirmLoading={modalLoading} destroyOnClose width={600}>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="标签名称" name="name" rules={[{ required: true, message: '请输入标签名称' }]}><Input placeholder="请输入标签名称" style={{ width: 200 }} /></Form.Item>
          <Form.Item label="分类" name="category"><Select placeholder="选择或输入分类" mode="tags" style={{ width: 200 }}><Select.Option value="Positive">积极情绪</Select.Option><Select.Option value="Negative">消极情绪</Select.Option><Select.Option value="Neutral">中性情绪</Select.Option></Select></Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="标签颜色" name="color"><Select placeholder="选择颜色" style={{ width: 200 }}><Select.Option value="#f50">🔴 红色</Select.Option><Select.Option value="#2db7f5">🔵 蓝色</Select.Option><Select.Option value="#87d068">🟢 绿色</Select.Option><Select.Option value="#108ee9">🔷 深蓝</Select.Option><Select.Option value="#f56a00">🟠 橙色</Select.Option><Select.Option value="#722ed1">🟣 紫色</Select.Option></Select></Form.Item>
          <Form.Item label="排序权重" name="sortOrder"><InputNumber placeholder="数字越小越靠前" min={0} style={{ width: 200 }} /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="图标标识" name="icon"><Input placeholder="可填写图标标识或emoji" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="标签描述" name="description"><Input.TextArea rows={3} placeholder="可填写该标签的详细说明" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical">
          <Form.Item label="启用状态" name="isActive" valuePropName="checked"><Switch checkedChildren="启用" unCheckedChildren="禁用" /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default EmotionTagPage;
