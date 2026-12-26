import React, { useEffect, useState } from 'react';
import { Card, Tag, message, Button, Space, Modal, Form, InputNumber, DatePicker, Row, Col, Statistic, Progress, Avatar, Select, Input, Tooltip, Divider } from 'antd';
import { UserOutlined, TagOutlined, ClockCircleOutlined, FireOutlined, BarChartOutlined, LineChartOutlined, PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined, TeamOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { userTagAPI } from '../../utils/api';

const UserTagPage = () => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [searchForm] = Form.useForm();
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalForm] = Form.useForm();

  const loadData = async (extraParams = {}) => {
    try {
      setLoading(true);
      const params = { ...extraParams };
      const res = await userTagAPI.getList(params);
      if (res.data.success) {
        setData(res.data.data || []);
      } else {
        message.error(res.data.message || '获取用户标签关系失败');
      }
    } catch (error) {
      console.error('获取用户标签关系失败:', error);
      message.error(error.response?.data?.message || error.message || '获取用户标签关系失败');
    } finally {
      setLoading(false);
    }
  };
  
  const loadUserProfile = async (userId) => {
    try {
      const res = await userTagAPI.getUserProfile(userId);
      if (res.data.success) {
        setUserProfile(res.data.data);
      } else {
        console.warn('获取用户画像失败:', res.data.message);
        // 即使API失败，也设置一个空对象，这样右侧面板仍然会显示
        setUserProfile({});
      }
    } catch (error) {
      console.error('获取用户画像失败:', error);
      // 即使API调用失败，也设置一个空对象
      setUserProfile({});
    }
  };
  
  const handleUserSelect = (userId) => {
    console.log('选中用户:', userId);
    setSelectedUserId(userId);
    if (userId) {
      loadUserProfile(userId);
    } else {
      setUserProfile(null);
    }
  };
  
  const handleSearch = () => {
    const values = searchForm.getFieldsValue();
    loadData(values);
  };
  
  const getUniqueUsers = () => {
    const users = [...new Set(data.map(item => item.userId))].filter(Boolean);
    return users;
  };
  
  const getUserData = (userId) => {
    return data.filter(item => item.userId === userId);
  };

  useEffect(() => {
    loadData();
  }, []);

  const formatDuration = (seconds) => {
    if (!seconds) return '0分钟';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}小时${minutes}分钟`;
    return `${minutes}分钟`;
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
      tagId: record.tagId,
      frequency: record.frequency,
      totalDuration: record.totalDuration,
      avgIntensity: record.avgIntensity,
      firstUseTime: record.firstUseTime ? dayjs(record.firstUseTime) : null,
      lastUseTime: record.lastUseTime ? dayjs(record.lastUseTime) : null,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该用户标签关系？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await userTagAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除用户标签关系失败:', error);
          message.error(error.response?.data?.message || error.message || '删除用户标签关系失败');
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
        firstUseTime: values.firstUseTime ? values.firstUseTime.format('YYYY-MM-DD HH:mm:ss') : null,
        lastUseTime: values.lastUseTime ? values.lastUseTime.format('YYYY-MM-DD HH:mm:ss') : null,
      };

      if (editingRecord) {
        await userTagAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await userTagAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存用户标签关系失败:', error);
      message.error(error.response?.data?.message || error.message || '保存用户标签关系失败');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, background: '#f5f5f5', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Form form={searchForm} layout="inline">
          <Form.Item label="用户ID" name="userId"><InputNumber min={1} placeholder="输入用户ID" style={{ width: 160 }} /></Form.Item>
          <Form.Item label="标签ID" name="tagId"><InputNumber min={1} placeholder="输入标签ID" style={{ width: 160 }} /></Form.Item>
          <Form.Item><Space><Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button><Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ background: '#722ed1', borderColor: '#722ed1' }}>新增关系</Button></Space></Form.Item>
        </Form>
      </Card>

      <Row gutter={16} style={{ flex: 1 }}>
        <Col span={8}>
          <Card bordered={false} title={<span><TeamOutlined style={{ marginRight: 8 }} />用户列表</span>} style={{ height: '100%' }}>
            <div style={{ height: 600, overflowY: 'auto' }}>
              {getUniqueUsers().map((userId) => {
                const userData = getUserData(userId);
                const totalFreq = userData.reduce((sum, item) => sum + (item.frequency || 0), 0);
                const avgIntensity = userData.length > 0 ? userData.reduce((sum, item) => sum + (item.avgIntensity || 0), 0) / userData.length : 0;
                return (
                  <Card key={userId} size="small" hoverable style={{ marginBottom: 12, border: selectedUserId === userId ? '2px solid #1890ff' : '1px solid #f0f0f0', borderRadius: 8, cursor: 'pointer' }} onClick={() => handleUserSelect(userId)}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <Avatar size={40} style={{ backgroundColor: '#1890ff', marginRight: 12 }}><UserOutlined /></Avatar>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>用户 #{userId}</div>
                          <div style={{ fontSize: 12, color: '#666' }}>{userData.length} 个标签</div>
                        </div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 12, color: '#666' }}>频次: {totalFreq}</div>
                        <div style={{ fontSize: 12, color: '#666' }}>强度: {avgIntensity.toFixed(1)}</div>
                      </div>
                    </div>
                  </Card>
                );
              })}
              {getUniqueUsers().length === 0 && <div style={{ textAlign: 'center', padding: 40, color: '#999' }}><TeamOutlined style={{ fontSize: 48, marginBottom: 16 }} /><div>暂无用户数据</div></div>}
            </div>
          </Card>
        </Col>
        
        <Col span={16}>
          {selectedUserId ? (
            <Card bordered={false} title={<span><UserOutlined style={{ marginRight: 8 }} />用户 #{selectedUserId} 的情绪画像</span>} style={{ height: '100%' }}>
              <div style={{ height: 600, overflowY: 'auto' }}>
                <Divider orientation="left">情绪标签关系</Divider>
                <Row gutter={[16, 16]}>
                  {getUserData(selectedUserId).map((item) => (
                    <Col key={item.id} xs={24} sm={12} md={8}>
                      <Card size="small" hoverable style={{ borderRadius: 12, border: `2px solid ${item.color || '#1890ff'}30`, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                          <Tag color={item.color || '#1890ff'} style={{ borderRadius: 12, fontSize: 12 }}>{item.tagName || `标签#${item.tagId}`}</Tag>
                          <Space><Button type="text" size="small" icon={<EditOutlined />} onClick={() => openEditModal(item)} /><Button type="text" size="small" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger /></Space>
                        </div>
                        
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontSize: 12, color: '#666' }}>使用频次</span>
                            <span style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>{item.frequency || 0}</span>
                          </div>
                          <Progress percent={Math.min((item.frequency || 0) / 50 * 100, 100)} size="small" strokeColor={item.color || '#1890ff'} />
                        </div>
                        
                        <div style={{ marginBottom: 8 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <span style={{ fontSize: 12, color: '#666' }}>情绪强度</span>
                            <span style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>{(Number(item.avgIntensity) || 0).toFixed(1)}/10</span>
                          </div>
                          <Progress percent={(Number(item.avgIntensity) || 0) * 10} size="small" strokeColor={item.color || '#1890ff'} />
                        </div>
                        
                        {item.totalDuration && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><span style={{ fontSize: 12, color: '#666' }}>总时长</span><span style={{ fontSize: 12, fontWeight: 600 }}>{formatDuration(item.totalDuration)}</span></div>}
                        
                        <div style={{ fontSize: 11, color: '#999', textAlign: 'center' }}>
                          {item.firstUseTime && <div>首次: {new Date(item.firstUseTime).toLocaleDateString()}</div>}
                          {item.lastUseTime && <div>最近: {new Date(item.lastUseTime).toLocaleDateString()}</div>}
                        </div>
                      </Card>
                    </Col>
                  ))}
                </Row>
              </div>
            </Card>
          ) : (
            <Card bordered={false} style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <div style={{ textAlign: 'center', color: '#999' }}>
                <UserOutlined style={{ fontSize: 64, marginBottom: 16 }} />
                <div style={{ fontSize: 16 }}>请选择一个用户查看详情</div>
              </div>
            </Card>
          )}
        </Col>
      </Row>

      <Modal open={modalVisible} title={editingRecord ? '编辑用户标签关系' : '创建新关系'} onOk={handleModalOk} onCancel={() => setModalVisible(false)} confirmLoading={modalLoading} destroyOnClose width={600}>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="用户ID" name="userId" rules={[{ required: true, message: '请输入用户ID' }]}><InputNumber min={1} style={{ width: 200 }} placeholder="请输入用户ID" /></Form.Item>
          <Form.Item label="标签ID" name="tagId" rules={[{ required: true, message: '请输入标签ID' }]}><InputNumber min={1} style={{ width: 200 }} placeholder="请输入标签ID" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="使用频次" name="frequency"><InputNumber min={0} style={{ width: 200 }} placeholder="使用次数" /></Form.Item>
          <Form.Item label="平均强度 (0-10)" name="avgIntensity"><InputNumber min={0} max={10} step={0.1} style={{ width: 200 }} placeholder="0-10" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="总使用时长(秒)" name="totalDuration"><InputNumber min={0} style={{ width: '100%' }} placeholder="累计时长（秒）" /></Form.Item>
        </Form>
        <Form form={modalForm} layout="inline">
          <Form.Item label="首次使用时间" name="firstUseTime"><DatePicker showTime style={{ width: 200 }} /></Form.Item>
          <Form.Item label="最近使用时间" name="lastUseTime"><DatePicker showTime style={{ width: 200 }} /></Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default UserTagPage;
