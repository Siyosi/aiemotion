import React, { useEffect, useState } from 'react';
import { Card, Form, Button, Space, Avatar, message, Modal, Input, Select, InputNumber, Switch, Row, Col, Badge, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, UserOutlined, StarOutlined, HeartOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { roleAPI } from '../../utils/api';

const { Option } = Select;

const RolePage = () => {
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

      const res = await roleAPI.getList(params);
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
        message.error(res.data.message || '获取陪伴角色失败');
      }
    } catch (error) {
      console.error('获取陪伴角色失败:', error);
      message.error(error.response?.data?.message || error.message || '获取陪伴角色失败');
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

  const handlePageChange = (page) => {
    setPagination(prev => ({ ...prev, current: page }));
  };

  const openCreateModal = () => {
    setEditingRecord(null);
    modalForm.resetFields();
    setModalVisible(true);
  };

  const openEditModal = (record) => {
    setEditingRecord(record);
    modalForm.setFieldsValue({
      name: record.name,
      type: record.type,
      personality: typeof record.personality === 'string' ? record.personality : JSON.stringify(record.personality),
      avatar: record.avatar,
      voiceStyle: record.voiceStyle,
      ageRange: record.ageRange,
      gender: record.gender,
      description: record.description,
      popularity: record.popularity,
      isDefault: record.isDefault,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该陪伴角色？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await roleAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除陪伴角色失败:', error);
          message.error(error.response?.data?.message || error.message || '删除陪伴角色失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      // 处理personality字段
      let personalityData = values.personality;
      if (typeof personalityData === 'string') {
        try {
          personalityData = JSON.parse(personalityData);
        } catch {
          personalityData = { description: personalityData };
        }
      }

      const payload = { ...values, personality: personalityData };

      if (editingRecord) {
        await roleAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await roleAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存陪伴角色失败:', error);
      message.error(error.response?.data?.message || error.message || '保存陪伴角色失败');
    } finally {
      setModalLoading(false);
    }
  };

  const getTypeColor = (type) => {
    const colors = {
      companion: '#52c41a',
      friend: '#1890ff',
      mentor: '#722ed1',
      therapist: '#fa8c16'
    };
    return colors[type] || '#666';
  };

  const getTypeIcon = (type) => {
    switch(type) {
      case 'companion': return <HeartOutlined />;
      case 'friend': return <UserOutlined />;
      case 'mentor': return <StarOutlined />;
      case 'therapist': return <HeartOutlined />;
      default: return <UserOutlined />;
    }
  };

  return (
    <div style={{ padding: 16, background: '#fff', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="类型" name="type">
            <Select allowClear placeholder="选择角色类型" style={{ width: 200 }}>
              <Option value="companion">companion</Option>
              <Option value="friend">friend</Option>
              <Option value="mentor">mentor</Option>
              <Option value="therapist">therapist</Option>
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
              <Button type="primary" onClick={openCreateModal} style={{ background: '#52c41a', borderColor: '#52c41a' }}>
                创建角色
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
                  <div style={{ position: 'relative', padding: 20, background: `linear-gradient(135deg, ${getTypeColor(item.type)}15, ${getTypeColor(item.type)}05)`, textAlign: 'center' }}>
                    <Avatar size={80} src={item.avatar} style={{ border: `3px solid ${getTypeColor(item.type)}` }}>
                      {item.name?.charAt(0) || 'AI'}
                    </Avatar>
                    {item.isDefault && (
                      <Badge.Ribbon text="默认" color={getTypeColor(item.type)} style={{ top: 10, right: -5 }} />
                    )}
                  </div>
                }
                actions={[
                  <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(item)} style={{ color: getTypeColor(item.type) }}>编辑</Button>,
                  <Button type="text" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger>删除</Button>
                ]}
              >
                <div style={{ textAlign: 'center', marginBottom: 12 }}>
                  <h3 style={{ margin: 0, color: getTypeColor(item.type), fontSize: 18 }}>{item.name}</h3>
                  <div style={{ margin: '8px 0', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 6 }}>
                    {getTypeIcon(item.type)}
                    <span style={{ color: getTypeColor(item.type), fontWeight: 500 }}>{item.type}</span>
                  </div>
                </div>
                
                <div style={{ marginBottom: 8 }}>
                  <div style={{ color: '#666', fontSize: 12, marginBottom: 4 }}>描述</div>
                  <div style={{ fontSize: 14, lineHeight: 1.4, minHeight: 42 }}>
                    {item.description ? String(item.description).slice(0, 60) + (String(item.description).length > 60 ? '...' : '') : '暂无描述'}
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <div>
                    <div style={{ color: '#666', fontSize: 12 }}>性别</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{item.gender || '-'}</div>
                  </div>
                  <div>
                    <div style={{ color: '#666', fontSize: 12 }}>年龄段</div>
                    <div style={{ fontSize: 14, fontWeight: 500 }}>{item.ageRange || '-'}</div>
                  </div>
                </div>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ color: '#666', fontSize: 12 }}>人气值</div>
                    <div style={{ fontSize: 14, fontWeight: 500, color: getTypeColor(item.type) }}>
                      <StarOutlined style={{ marginRight: 4 }} />
                      {item.popularity || 0}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: '#666', fontSize: 12 }}>声音风格</div>
                    <div style={{ fontSize: 12, color: '#999' }}>{item.voiceStyle || '-'}</div>
                  </div>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
        
        {data.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            <UserOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>暂无陪伴角色数据</div>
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
        title={editingRecord ? '编辑陪伴角色' : '创建陪伴角色'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
        width={700}
      >
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item label="角色名称" name="name" rules={[{ required: true, message: '请输入角色名称' }]}>
                <Input placeholder="请输入角色名称" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item label="角色类型" name="type" rules={[{ required: true, message: '请选择角色类型' }]}>
                <Select placeholder="选择角色类型">
                  <Select.Option value="companion">陪伴者</Select.Option>
                  <Select.Option value="friend">朋友</Select.Option>
                  <Select.Option value="mentor">导师</Select.Option>
                  <Select.Option value="therapist">治疗师</Select.Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item label="头像链接" name="avatar">
            <Input placeholder="请输入头像图片链接" />
          </Form.Item>
          
          <Form.Item label="角色描述" name="description">
            <Input.TextArea rows={3} placeholder="请输入角色描述" />
          </Form.Item>
          
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item label="性别" name="gender">
                <Select placeholder="选择性别">
                  <Select.Option value="male">男性</Select.Option>
                  <Select.Option value="female">女性</Select.Option>
                  <Select.Option value="neutral">中性</Select.Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="年龄段" name="ageRange">
                <Input placeholder="例如：18-35" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item label="人气值" name="popularity">
                <InputNumber min={0} style={{ width: '100%' }} placeholder="人气值" />
              </Form.Item>
            </Col>
          </Row>
          
          <Form.Item label="声音风格" name="voiceStyle">
            <Input placeholder="例如：温柔、清晰、深沉" />
          </Form.Item>
          
          <Form.Item label="人设特征" name="personality">
            <Input.TextArea rows={3} placeholder="请输入JSON格式的人设特征或简单描述" />
          </Form.Item>
          
          <Form.Item label="设为默认角色" name="isDefault" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default RolePage;

