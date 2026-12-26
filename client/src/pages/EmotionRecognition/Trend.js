import React, { useEffect, useState } from 'react';
import { Card, List, Form, InputNumber, DatePicker, Button, Space, Tag, message, Modal, Input, Progress, Pagination } from 'antd';
import { SearchOutlined, ReloadOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { trendAPI } from '../../utils/api';

const { RangePicker } = DatePicker;

const TrendPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalForm] = Form.useForm();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const loadData = async (extraParams = {}) => {
    try {
      setLoading(true);
      const values = form.getFieldsValue();
      const params = { ...extraParams };

      if (values.userId) params.userId = values.userId;
      if (values.dateRange && values.dateRange.length === 2) {
        params.startDate = values.dateRange[0].format('YYYY-MM-DD');
        params.endDate = values.dateRange[1].format('YYYY-MM-DD');
      }

      const res = await trendAPI.getList(params);
      if (res.data.success) {
        setData(res.data.data || []);
      } else {
        message.error(res.data.message || '获取情绪趋势失败');
      }
    } catch (error) {
      console.error('获取情绪趋势失败:', error);
      message.error(error.response?.data?.message || error.message || '获取情绪趋势失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSearch = () => {
    loadData();
  };

  const handleReset = () => {
    form.resetFields();
    loadData();
  };

  const handlePageChange = (current, size) => {
    setPage(current);
    setPageSize(size);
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
      date: record.date ? dayjs(record.date) : null,
      mainEmotion: record.mainEmotion,
      distribution: record.distribution ? JSON.stringify(record.distribution) : '',
      stability: record.stability,
      peakTime: record.peakTime,
      lowTime: record.lowTime,
      avgIntensity: record.avgIntensity,
      changeRate: record.changeRate,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该情绪趋势记录？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await trendAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除情绪趋势记录失败:', error);
          message.error(error.response?.data?.message || error.message || '删除情绪趋势记录失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);

      let distributionParsed = null;
      if (values.distribution) {
        try {
          distributionParsed = JSON.parse(values.distribution);
        } catch (e) {
          message.error('情绪分布(JSON) 格式不正确，请输入合法的 JSON');
          setModalLoading(false);
          return;
        }
      }

      const payload = {
        userId: values.userId,
        date: values.date ? values.date.format('YYYY-MM-DD') : null,
        mainEmotion: values.mainEmotion,
        distribution: distributionParsed,
        stability: values.stability,
        peakTime: values.peakTime,
        lowTime: values.lowTime,
        avgIntensity: values.avgIntensity,
        changeRate: values.changeRate,
      };

      if (editingRecord) {
        await trendAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await trendAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存情绪趋势记录失败:', error);
      message.error(error.response?.data?.message || error.message || '保存情绪趋势记录失败');
    } finally {
      setModalLoading(false);
    }
  };

  return (
    <div style={{ padding: 16, background: '#fff', minHeight: '100vh', fontSize: 18 }}>
      <Card bordered={false} style={{ marginBottom: 8 }}>
        <Form form={form} layout="inline">
          <Form.Item label="用户ID" name="userId">
            <InputNumber min={1} placeholder="输入用户ID" style={{ width: 160 }} />
          </Form.Item>
          <Form.Item label="日期范围" name="dateRange">
            <RangePicker />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>
                查询
              </Button>
              <Button icon={<ReloadOutlined />} onClick={handleReset}>
                重置
              </Button>
              <Button type="primary" onClick={openCreateModal}>
                新增
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card bordered={false}>
        <div style={{ height: 700, overflowY: 'auto' }}>
          {/** 只在可视区域内渲染当前页数据，避免整个页面滚动 */}
          <List
            loading={loading}
            dataSource={data.slice((page - 1) * pageSize, page * pageSize)}
            grid={{ gutter: 16, column: 2 }}
            renderItem={(item) => (
              <List.Item key={item.id}>
                <Card
                  bordered
                  title={
                    <Space size={12}>
                      <span>ID: {item.id}</span>
                      <span>用户ID: {item.userId}</span>
                      {item.mainEmotion ? <Tag color="blue">{item.mainEmotion}</Tag> : <Tag>未识别</Tag>}
                    </Space>
                  }
                  extra={
                    <Space>
                      <Button type="link" onClick={() => openEditModal(item)}>修改</Button>
                      <Button type="link" danger onClick={() => handleDelete(item)}>删除</Button>
                    </Space>
                  }
                  style={{ height: '100%' }}
                >
                  <Space direction="vertical" size={6} style={{ width: '100%' }}>
                    <div>日期：{item.date || '-'}</div>
                    <div>
                      平均强度：
                      {item.avgIntensity != null ? (
                        <span style={{ marginLeft: 8 }}>
                          <Progress
                            percent={Math.min(100, Math.max(0, Number(item.avgIntensity) * 10))}
                            size="small"
                            showInfo={false}
                          />
                          <span style={{ marginLeft: 8 }}> {item.avgIntensity} / 10</span>
                        </span>
                      ) : (
                        <span>-</span>
                      )}
                    </div>
                    <div>稳定度：{item.stability != null ? item.stability : '-'}</div>
                    <div>高峰时间：{item.peakTime || '-'}</div>
                    <div>低谷时间：{item.lowTime || '-'}</div>
                    <div>变化率：{item.changeRate != null ? item.changeRate : '-'}</div>
                    <div>
                      情绪分布：
                      <span style={{ marginLeft: 8 }}>
                        {item.distribution ? JSON.stringify(item.distribution).slice(0, 80) + (JSON.stringify(item.distribution).length > 80 ? '...' : '') : '-'}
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
          current={page}
          pageSize={pageSize}
          total={data.length}
          showSizeChanger
          showQuickJumper
          showTotal={(total, range) => `第 ${range[0]}-${range[1]} 条，共 ${total} 条记录`}
          onChange={handlePageChange}
        />
      </Card>

      <Modal
        open={modalVisible}
        title={editingRecord ? '修改情绪趋势记录' : '新增情绪趋势记录'}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
        confirmLoading={modalLoading}
        destroyOnClose
      >
        <Form form={modalForm} layout="horizontal" style={{ whiteSpace: 'nowrap', overflowX: 'auto', fontSize: 18 }}>
          <Form.Item label="用户ID" name="userId" rules={[{ required: true, message: '请输入用户ID' }]}>
            <InputNumber min={1} style={{ width: '100%' }} placeholder="请输入用户ID" />
          </Form.Item>
          <Form.Item label="日期" name="date" rules={[{ required: true, message: '请选择日期' }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="主情绪" name="mainEmotion">
            <Input placeholder="例如：joy / sad 等" />
          </Form.Item>
          <Form.Item label="情绪分布(JSON)" name="distribution">
            <Input.TextArea rows={3} placeholder='例如：{"joy":0.5,"sad":0.2}' />
          </Form.Item>
          <Form.Item label="稳定度" name="stability">
            <InputNumber min={0} max={1} step={0.01} style={{ width: '100%' }} placeholder="0-1" />
          </Form.Item>
          <Form.Item label="高峰时间" name="peakTime">
            <Input placeholder="例如：下午三点" />
          </Form.Item>
          <Form.Item label="低谷时间" name="lowTime">
            <Input placeholder="例如：凌晨" />
          </Form.Item>
          <Form.Item label="平均强度" name="avgIntensity">
            <InputNumber min={0} max={10} style={{ width: '100%' }} placeholder="0-10" />
          </Form.Item>
          <Form.Item label="变化率" name="changeRate">
            <InputNumber style={{ width: '100%' }} placeholder="可填写变化幅度" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default TrendPage;
