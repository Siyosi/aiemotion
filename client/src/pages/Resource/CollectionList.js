import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Select, Button, Space, Tag, message, Modal, Input, Rate, List, Avatar, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined, HeartOutlined, EditOutlined, DeleteOutlined, PlusOutlined, EyeOutlined, StarOutlined } from '@ant-design/icons';
import { collectionAPI } from '../../utils/api';

const { Option } = Select;

const CollectionListPage = () => {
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
      if (values.isFavorite !== undefined) params.isFavorite = values.isFavorite;

      const res = await collectionAPI.getList(params);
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
        message.error(res.data.message || '获取收藏列表失败');
      }
    } catch (error) {
      console.error('获取收藏列表失败:', error);
      message.error(error.response?.data?.message || error.message || '获取收藏列表失败');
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
      resourceId: record.resourceId,
      note: record.note,
      viewCount: record.viewCount,
      isFavorite: record.isFavorite,
      rating: record.rating,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该收藏？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await collectionAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除收藏失败:', error);
          message.error(error.response?.data?.message || error.message || '删除收藏失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      if (editingRecord) {
        await collectionAPI.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await collectionAPI.create(values);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存收藏失败:', error);
      message.error(error.response?.data?.message || error.message || '保存收藏失败');
    } finally {
      setModalLoading(false);
    }
  };


  return (
    <div style={{ padding: 16, background: '#fff', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="用户ID" name="userId">
            <InputNumber min={1} placeholder="输入用户ID" style={{ width: 160 }} />
          </Form.Item>
          <Form.Item label="是否收藏中" name="isFavorite">
            <Select allowClear placeholder="选择状态" style={{ width: 160 }}>
              <Option value="true">是</Option>
              <Option value="false">否</Option>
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
              <Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ background: '#fa8c16', borderColor: '#fa8c16' }}>
                新增收藏
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false} style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <List
          style={{ height: 650, overflowY: 'auto', paddingRight: 4 }}
          loading={loading}
          dataSource={data}
          renderItem={(item) => (
            <List.Item
              key={item.id}
              style={{ 
                padding: '16px 20px', 
                borderRadius: 12, 
                marginBottom: 12, 
                border: '1px solid #f0f0f0',
                background: item.isFavorite ? 'linear-gradient(135deg, #fff7e6, #fff2e8)' : '#fafafa'
              }}
              actions={[
                <Button type="text" icon={<EyeOutlined />} style={{ color: '#fa8c16' }}>查看</Button>,
                <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(item)} style={{ color: '#1890ff' }}>编辑</Button>,
                <Button type="text" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger>删除</Button>
              ]}
            >
              <List.Item.Meta
                avatar={
                  <Avatar 
                    size={64} 
                    style={{ 
                      backgroundColor: item.isFavorite ? '#fa8c16' : '#d9d9d9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                    icon={item.isFavorite ? <HeartOutlined /> : <StarOutlined />}
                  />
                }
                title={
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 16, fontWeight: 600, color: '#262626' }}>
                      资源 #{item.resourceId}
                    </span>
                    <Tag color={item.isFavorite ? 'orange' : 'default'} style={{ borderRadius: 12 }}>
                      {item.isFavorite ? '收藏中' : '已移除'}
                    </Tag>
                    {item.rating && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Rate disabled value={item.rating} style={{ fontSize: 14 }} />
                        <span style={{ fontSize: 12, color: '#666' }}>({item.rating})</span>
                      </div>
                    )}
                  </div>
                }
                description={
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 8 }}>
                      <div style={{ fontSize: 13, color: '#666' }}>
                        <strong>用户:</strong> #{item.userId}
                      </div>
                      <div style={{ fontSize: 13, color: '#666' }}>
                        <strong>查看次数:</strong> {item.viewCount || 0}
                      </div>
                      <div style={{ fontSize: 13, color: '#666' }}>
                        <strong>收藏时间:</strong> {item.collectTime ? new Date(item.collectTime).toLocaleDateString() : '-'}
                      </div>
                      {item.lastViewTime && (
                        <div style={{ fontSize: 13, color: '#666' }}>
                          <strong>最近查看:</strong> {new Date(item.lastViewTime).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                    {item.note && (
                      <div style={{ 
                        fontSize: 14, 
                        color: '#595959', 
                        backgroundColor: '#f8f8f8', 
                        padding: '8px 12px', 
                        borderRadius: 8, 
                        marginTop: 8,
                        borderLeft: `3px solid ${item.isFavorite ? '#fa8c16' : '#d9d9d9'}`
                      }}>
                        <strong>备注:</strong> {item.note}
                      </div>
                    )}
                  </div>
                }
              />
            </List.Item>
          )}
        />
        
        {data.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
            <HeartOutlined style={{ fontSize: 48, marginBottom: 16 }} />
            <div>暂无收藏数据</div>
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
        title={editingRecord ? '编辑收藏' : '新增收藏'}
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
          <Form.Item label="资源ID" name="resourceId" rules={[{ required: true, message: '请输入资源ID' }]}>
            <InputNumber min={1} style={{ width: 200 }} placeholder="请输入资源ID" />
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="查看次数" name="viewCount">
            <InputNumber min={0} style={{ width: 200 }} placeholder="查看次数" />
          </Form.Item>
          <Form.Item label="个人评分" name="rating">
            <Select placeholder="选择评分" style={{ width: 200 }}>
              <Select.Option value={1}>1星</Select.Option>
              <Select.Option value={2}>2星</Select.Option>
              <Select.Option value={3}>3星</Select.Option>
              <Select.Option value={4}>4星</Select.Option>
              <Select.Option value={5}>5星</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ fontSize: 16, marginBottom: 16 }}>
          <Form.Item label="是否收藏中" name="isFavorite" valuePropName="checked">
            <Select placeholder="选择状态" style={{ width: 200 }}>
              <Select.Option value={true}>收藏中</Select.Option>
              <Select.Option value={false}>已移除</Select.Option>
            </Select>
          </Form.Item>
        </Form>
        <Form form={modalForm} layout="vertical" style={{ fontSize: 16 }}>
          <Form.Item label="备注" name="note">
            <Input.TextArea rows={3} placeholder="请输入收藏备注" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default CollectionListPage;

