import React, { useEffect, useState } from 'react';
import { Card, List, Form, InputNumber, Select, Button, Space, Tag, message, Modal, Input, Switch, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, HeartOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { assessmentAPI } from '../../utils/api';

const { Option } = Select;

const AssessmentPage = () => {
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

      const res = await assessmentAPI.getList(params);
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
        message.error(res.data.message || '获取心理评估失败');
      }
    } catch (error) {
      console.error('获取心理评估失败:', error);
      message.error(error.response?.data?.message || error.message || '获取心理评估失败');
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
      score: record.score,
      level: record.level,
      questions: record.questions,
      suggestion: record.suggestion,
      followUp: record.followUp,
      testTime: record.testTime,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该心理评估记录？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await assessmentAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除心理评估记录失败:', error);
          message.error(error.response?.data?.message || error.message || '删除心理评估记录失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      if (editingRecord) {
        await assessmentAPI.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await assessmentAPI.create(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存心理评估记录失败:', error);
      message.error(error.response?.data?.message || error.message || '保存心理评估记录失败');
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
          <Form.Item label="量表类型" name="type">
            <Select allowClear placeholder="选择量表类型" style={{ width: 200 }}>
              <Option value="depression">抑郁</Option>
              <Option value="anxiety">焦虑</Option>
              <Option value="stress">压力</Option>
              <Option value="sleep">睡眠</Option>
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
                新增评估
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
                      <HeartOutlined style={{ color: '#ff7875' }} />
                      <span>{item.type || '心理评估'}</span>
                      {item.followUp && <CheckCircleOutlined style={{ color: '#52c41a' }} />}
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
                      <span>得分：<strong style={{ color: '#1890ff', fontSize: '16px' }}>{item.score || '-'}</strong></span>
                      {item.level && <Tag color="volcano" style={{ borderRadius: 12 }}>{item.level}</Tag>}
                    </div>
                    <div>
                      建议：
                      <span style={{ marginLeft: 8, color: '#595959' }}>
                        {item.suggestion ? String(item.suggestion).slice(0, 60) + (String(item.suggestion).length > 60 ? '...' : '') : '-'}
                      </span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span>需跟进：{item.followUp ? <Tag color="orange">是</Tag> : <Tag color="default">否</Tag>}</span>
                      <span style={{ color: '#999', fontSize: '12px' }}>
                        {item.testTime ? new Date(item.testTime).toLocaleDateString() : '-'}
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
        title={editingRecord ? '修改心理评估记录' : '新增心理评估记录'}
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
          <Form.Item label="量表类型" name="type" rules={[{ required: true, message: '请选择量表类型' }]}>
            <Select placeholder="选择量表类型" style={{ width: 200 }}>
              <Select.Option value="depression">抑郁量表</Select.Option>
              <Select.Option value="anxiety">焦虑量表</Select.Option>
              <Select.Option value="stress">压力量表</Select.Option>
              <Select.Option value="sleep">睡眠质量</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="得分" name="score">
            <InputNumber min={0} max={100} style={{ width: 200 }} placeholder="评估得分" />
          </Form.Item>
          <Form.Item label="等级" name="level">
            <Select placeholder="选择等级" style={{ width: 200 }}>
              <Select.Option value="正常">正常</Select.Option>
              <Select.Option value="轻度">轻度</Select.Option>
              <Select.Option value="中度">中度</Select.Option>
              <Select.Option value="重度">重度</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="建议" name="suggestion">
            <Input.TextArea rows={3} placeholder="请输入心理健康建议" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <Form.Item label="是否需要跟进" name="followUp" valuePropName="checked">
            <Switch />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AssessmentPage;

