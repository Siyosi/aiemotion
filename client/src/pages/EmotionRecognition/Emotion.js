import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Select, DatePicker, Button, Space, Tag, message, Modal, Input, Timeline, Row, Col, Progress, Statistic, Avatar } from 'antd';
import { SearchOutlined, ReloadOutlined, PlusOutlined, HeartOutlined, ThunderboltOutlined, CloudOutlined, EnvironmentOutlined, ClockCircleOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { emotionAPI } from '../../utils/api';

const { RangePicker } = DatePicker;
const { Option } = Select;

const EmotionPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 8, total: 0 });
  const [stats, setStats] = useState({ total: 0, today: 0, avgIntensity: 0, avgConfidence: 0, emotionDistribution: {} });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalForm] = Form.useForm();

  const loadData = async (extraParams = {}) => {
    try {
      setLoading(true);
      const values = form.getFieldsValue();

      // 合并分页参数，extraParams 中的 page 优先
      const currentPage = extraParams.page !== undefined ? extraParams.page : pagination.current;
      const currentPageSize = extraParams.pageSize !== undefined ? extraParams.pageSize : pagination.pageSize;

      const params = {
        page: currentPage,
        pageSize: currentPageSize,
      };

      if (values.userId) params.userId = values.userId;
      if (values.type) params.type = values.type;
      if (values.timeRange && values.timeRange.length === 2) {
        params.startTime = values.timeRange[0].startOf('day').format('YYYY-MM-DD HH:mm:ss');
        params.endTime = values.timeRange[1].endOf('day').format('YYYY-MM-DD HH:mm:ss');
      }

      const [listRes, statsRes] = await Promise.all([
        emotionAPI.getList(params),
        emotionAPI.getStats() // 统计数据不需要参数
      ]);
      
      if (listRes.data.success) {
        const list = listRes.data.data.list || [];
        const p = listRes.data.data.pagination || {};
        setData(list);
        setPagination(prev => ({ 
          ...prev, 
          current: p.current || currentPage, 
          pageSize: p.pageSize || currentPageSize, 
          total: p.total || 0 
        }));
      } else {
        message.error(listRes.data.message || '获取情绪记录失败');
      }
      
      if (statsRes.data.success) {
        setStats(statsRes.data.data || {});
      } else {
        console.warn('获取统计数据失败:', statsRes.data.message);
      }
    } catch (error) {
      console.error('获取情绪记录失败:', error);
      message.error(error.response?.data?.message || error.message || '获取情绪记录失败');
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
      intensity: record.intensity,
      confidence: record.confidence,
      triggers: record.triggers,
      context: record.context,
      location: record.location,
      weather: record.weather,
      recordTime: record.recordTime ? dayjs(record.recordTime) : null,
    });
    setModalVisible(true);
  };

  const handleDelete = async (record) => {
    Modal.confirm({
      title: '确认删除该情绪记录？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await emotionAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除情绪记录失败:', error);
          message.error(error.response?.data?.message || error.message || '删除情绪记录失败');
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
        recordTime: values.recordTime ? values.recordTime.format('YYYY-MM-DD HH:mm:ss') : null,
      };

      if (editingRecord) {
        await emotionAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await emotionAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存情绪记录失败:', error);
      message.error(error.response?.data?.message || error.message || '保存情绪记录失败');
    } finally {
      setModalLoading(false);
    }
  };

  const getEmotionColor = (type) => {
    const colors = { joy: '#52c41a', sad: '#1890ff', angry: '#ff4d4f', fear: '#722ed1', surprise: '#fa8c16', disgust: '#13c2c2', neutral: '#8c8c8c', stress: '#f5222d', relief: '#389e0d', anxiety: '#9254de', pride: '#fa541c', lonely: '#096dd9', excitement: '#eb2f96', satisfaction: '#52c41a', frustration: '#ff7a45', hope: '#1890ff', tired: '#8c8c8c', concern: '#faad14', curiosity: '#13c2c2', disappointment: '#722ed1' };
    return colors[type] || '#1890ff';
  };
  
  const getEmotionIcon = (type) => {
    const icons = { joy: '😊', sad: '😢', angry: '😠', fear: '😨', surprise: '😲', disgust: '🤢', neutral: '😐', stress: '😰', relief: '😌', anxiety: '😟', pride: '😤', lonely: '😔', excitement: '🤩', satisfaction: '😌', frustration: '😤', hope: '🙂', tired: '😴', concern: '😟', curiosity: '🤔', disappointment: '😞' };
    return icons[type] || '😐';
  };

  return (
    <div style={{ padding: 16, background: '#f5f5f5', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Form form={form} layout="inline">
          <Form.Item label="用户ID" name="userId"><InputNumber min={1} placeholder="输入用户ID" style={{ width: 160 }} /></Form.Item>
          <Form.Item label="情绪类型" name="type"><Select allowClear placeholder="选择情绪类型" style={{ width: 200 }}><Option value="joy">喜悦</Option><Option value="sad">悲伤</Option><Option value="angry">愤怒</Option><Option value="fear">恐惧</Option><Option value="surprise">惊讶</Option><Option value="disgust">厌恶</Option><Option value="neutral">中性</Option><Option value="stress">压力</Option><Option value="anxiety">焦虑</Option></Select></Form.Item>
          <Form.Item label="时间范围" name="timeRange"><RangePicker /></Form.Item>
          <Form.Item><Space><Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button><Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button><Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ background: '#52c41a', borderColor: '#52c41a' }}>记录情绪</Button></Space></Form.Item>
        </Form>
      </Card>

      <Card bordered={false} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 650, overflowY: 'auto', padding: '0 16px' }}>
          <Timeline mode="left">
            {data.map((item) => (
              <Timeline.Item key={item.id} dot={<Avatar size={40} style={{ backgroundColor: getEmotionColor(item.type), fontSize: 20 }}>{getEmotionIcon(item.type)}</Avatar>} color={getEmotionColor(item.type)}>
                <Card size="small" style={{ marginBottom: 16, borderRadius: 12, border: `2px solid ${getEmotionColor(item.type)}30`, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} title={<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><Space><Tag color={getEmotionColor(item.type)} style={{ borderRadius: 12, fontSize: 14, padding: '4px 12px' }}>{item.type}</Tag><span style={{ color: '#666', fontSize: 12 }}>用户 #{item.userId}</span></Space><Space><Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEditModal(item)} style={{ color: '#1890ff' }}>编辑</Button><Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger>删除</Button></Space></div>}>
                  <Row gutter={16}>
                    <Col span={12}>
                      <div style={{ marginBottom: 12 }}><div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}><ThunderboltOutlined style={{ color: getEmotionColor(item.type), marginRight: 8 }} /><span style={{ fontWeight: 600 }}>强度: </span><Progress percent={(item.intensity || 0) * 10} size="small" strokeColor={getEmotionColor(item.type)} style={{ flex: 1, marginLeft: 8 }} /></div><div style={{ display: 'flex', alignItems: 'center', marginBottom: 8 }}><span style={{ fontWeight: 600, marginRight: 8 }}>置信度: </span><Progress percent={(item.confidence || 0) * 100} size="small" strokeColor="#1890ff" style={{ flex: 1 }} /></div></div>
                      {item.triggers && <div style={{ marginBottom: 8 }}><span style={{ color: '#666', fontSize: 12 }}>触发因素</span><div style={{ fontSize: 14, color: '#262626', marginTop: 4 }}>{item.triggers}</div></div>}
                    </Col>
                    <Col span={12}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {item.location && <div style={{ display: 'flex', alignItems: 'center' }}><EnvironmentOutlined style={{ color: '#52c41a', marginRight: 8 }} /><span style={{ fontSize: 14 }}>{item.location}</span></div>}
                        {item.weather && <div style={{ display: 'flex', alignItems: 'center' }}><CloudOutlined style={{ color: '#1890ff', marginRight: 8 }} /><span style={{ fontSize: 14 }}>{item.weather}</span></div>}
                        <div style={{ display: 'flex', alignItems: 'center' }}><ClockCircleOutlined style={{ color: '#666', marginRight: 8 }} /><span style={{ fontSize: 12, color: '#666' }}>{item.recordTime ? new Date(item.recordTime).toLocaleString() : '-'}</span></div>
                      </div>
                    </Col>
                  </Row>
                  {item.context && <div style={{ marginTop: 12, padding: 12, background: '#f9f9f9', borderRadius: 8, borderLeft: `4px solid ${getEmotionColor(item.type)}` }}><div style={{ color: '#666', fontSize: 12, marginBottom: 4 }}>情境描述</div><div style={{ fontSize: 14, color: '#262626', lineHeight: 1.5 }}>{item.context}</div></div>}
                </Card>
              </Timeline.Item>
            ))}
          </Timeline>
          {data.length === 0 && !loading && <div style={{ textAlign: 'center', padding: 60, color: '#999' }}><HeartOutlined style={{ fontSize: 48, marginBottom: 16 }} /><div>暂无情绪记录数据</div></div>}
        </div>
        
        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16, textAlign: 'center' }}>
          <Space>
            <Button onClick={() => handlePageChange(pagination.current - 1, pagination.pageSize)} disabled={pagination.current <= 1}>上一页</Button>
            <span>第 {pagination.current} 页，共 {pagination.total > 0 ? Math.ceil(pagination.total / pagination.pageSize) : 1} 页（共 {pagination.total} 条）</span>
            <Button onClick={() => handlePageChange(pagination.current + 1, pagination.pageSize)} disabled={pagination.current >= Math.ceil((pagination.total || 0) / pagination.pageSize) || pagination.total === 0}>下一页</Button>
          </Space>
        </div>
      </Card>

      <Modal open={modalVisible} title={editingRecord ? '编辑情绪记录' : '记录新情绪'} onOk={handleModalOk} onCancel={() => setModalVisible(false)} confirmLoading={modalLoading} destroyOnClose width={600}>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="用户ID" name="userId" rules={[{ required: true, message: '请输入用户ID' }]}><InputNumber min={1} style={{ width: 200 }} placeholder="请输入用户ID" /></Form.Item>
          <Form.Item label="情绪类型" name="type" rules={[{ required: true, message: '请选择情绪类型' }]}><Select placeholder="请选择情绪类型" style={{ width: 200 }}><Option value="joy">😊 喜悦</Option><Option value="sad">😢 悲伤</Option><Option value="angry">😠 愤怒</Option><Option value="fear">😨 恐惧</Option><Option value="surprise">😲 惊讶</Option><Option value="disgust">🤢 厌恶</Option><Option value="neutral">😐 中性</Option><Option value="stress">😰 压力</Option><Option value="anxiety">😟 焦虑</Option></Select></Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="强度 (1-10)" name="intensity"><InputNumber min={1} max={10} style={{ width: 150 }} placeholder="1-10" /></Form.Item>
          <Form.Item label="置信度 (0-1)" name="confidence"><InputNumber min={0} max={1} step={0.01} style={{ width: 150 }} placeholder="0-1" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="触发因素" name="triggers"><Input placeholder="例如：学习压力、人际冲突等" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="情境描述" name="context"><Input.TextArea rows={3} placeholder="简单描述当时的场景和感受" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="位置" name="location"><Input placeholder="例如：教室、宿舍、图书馆" style={{ width: 200 }} /></Form.Item>
          <Form.Item label="天气" name="weather"><Input placeholder="例如：晴、阴、雨" style={{ width: 200 }} /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical">
          <Form.Item label="记录时间" name="recordTime"><DatePicker showTime style={{ width: '100%' }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default EmotionPage;
