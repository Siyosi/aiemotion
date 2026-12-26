import React, { useEffect, useState } from 'react';
import { Card, Form, InputNumber, Select, Button, Space, Tag, message, Modal, Input, Row, Col, Upload, Image, Progress, Statistic, Avatar, Tooltip } from 'antd';
import { SearchOutlined, ReloadOutlined, PlusOutlined, FileTextOutlined, SoundOutlined, VideoCameraOutlined, PictureOutlined, UserOutlined, UploadOutlined, PlayCircleOutlined, EyeOutlined, EditOutlined, DeleteOutlined, CloudUploadOutlined } from '@ant-design/icons';
import { mediaAPI } from '../../utils/api';

const { Option } = Select;
const { Dragger } = Upload;

const MediaPage = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 12, total: 0 });
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewContent, setPreviewContent] = useState(null);
  const [uploadList, setUploadList] = useState([]);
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

      if (values.emotionId) params.emotionId = values.emotionId;
      if (values.mediaType) params.mediaType = values.mediaType;

      const res = await mediaAPI.getList(params);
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
        message.error(res.data.message || '获取多模态数据失败');
      }
    } catch (error) {
      console.error('获取多模态数据失败:', error);
      message.error(error.response?.data?.message || error.message || '获取多模态数据失败');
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
      emotionId: record.emotionId,
      mediaType: record.mediaType,
      content: record.content,
      fileUrl: record.fileUrl,
      fileSize: record.fileSize,
      duration: record.duration,
      processStatus: record.processStatus,
    });
    setModalVisible(true);
  };

  const handleDelete = (record) => {
    Modal.confirm({
      title: '确认删除该多模态数据？',
      content: '删除后将无法恢复，请确认是否继续操作。',
      okText: '删除',
      okType: 'danger',
      cancelText: '取消',
      async onOk() {
        try {
          await mediaAPI.delete(record.id);
          message.success('删除成功');
          loadData();
        } catch (error) {
          console.error('删除多模态数据失败:', error);
          message.error(error.response?.data?.message || error.message || '删除多模态数据失败');
        }
      },
    });
  };

  const handleModalOk = async () => {
    try {
      const values = await modalForm.validateFields();
      setModalLoading(true);
      const payload = { ...values };

      if (editingRecord) {
        await mediaAPI.update(editingRecord.id, payload);
        message.success('更新成功');
      } else {
        await mediaAPI.create(payload);
        message.success('创建成功');
      }

      setModalVisible(false);
      loadData();
    } catch (error) {
      if (error?.errorFields) return;
      console.error('保存多模态数据失败:', error);
      message.error(error.response?.data?.message || error.message || '保存多模态数据失败');
    } finally {
      setModalLoading(false);
    }
  };

  const getMediaIcon = (type) => {
    const icons = { text: <FileTextOutlined />, voice: <SoundOutlined />, face: <UserOutlined />, video: <VideoCameraOutlined />, image: <PictureOutlined /> };
    return icons[type] || <FileTextOutlined />;
  };
  
  const getMediaColor = (type) => {
    const colors = { text: '#1890ff', voice: '#52c41a', face: '#fa8c16', video: '#722ed1', image: '#eb2f96' };
    return colors[type] || '#1890ff';
  };
  
  const formatFileSize = (bytes) => {
    if (!bytes) return '-';
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };
  
  const handlePreview = (item) => {
    setPreviewContent(item);
    setPreviewVisible(true);
  };
  
  const handleUpload = async (info) => {
    const { status, response } = info.file;
    if (status === 'done') {
      message.success(`${info.file.name} 文件上传成功`);
      loadData();
    } else if (status === 'error') {
      message.error(`${info.file.name} 文件上传失败`);
    }
  };

  return (
    <div style={{ padding: 16, background: '#f5f5f5', height: '100vh', boxSizing: 'border-box', display: 'flex', flexDirection: 'column' }}>
      <Card bordered={false} style={{ marginBottom: 16 }}>
        <Form form={form} layout="inline">
          <Form.Item label="情绪记录ID" name="emotionId"><InputNumber min={1} placeholder="输入情绪记录ID" style={{ width: 180 }} /></Form.Item>
          <Form.Item label="类型" name="mediaType"><Select allowClear placeholder="选择类型" style={{ width: 160 }}><Option value="text">📝 文本</Option><Option value="voice">🎤 语音</Option><Option value="face">😀 人脸</Option><Option value="video">🎥 视频</Option><Option value="image">🖼️ 图片</Option></Select></Form.Item>
          <Form.Item><Space><Button type="primary" icon={<SearchOutlined />} onClick={handleSearch}>查询</Button><Button icon={<ReloadOutlined />} onClick={handleReset}>重置</Button><Button type="primary" icon={<PlusOutlined />} onClick={openCreateModal} style={{ background: '#722ed1', borderColor: '#722ed1' }}>上传数据</Button></Space></Form.Item>
        </Form>
      </Card>

      <Card bordered={false} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ height: 650, overflowY: 'auto', padding: '0 8px' }}>
          <Row gutter={[16, 16]}>
            {data.map((item) => (
              <Col key={item.id} xs={24} sm={12} md={8} lg={6}>
                <Card hoverable size="small" style={{ borderRadius: 12, border: `2px solid ${getMediaColor(item.mediaType)}30`, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} cover={<div style={{ height: 120, background: `linear-gradient(135deg, ${getMediaColor(item.mediaType)}15, ${getMediaColor(item.mediaType)}05)`, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>{item.mediaType === 'image' && item.fileUrl ? <Image src={item.fileUrl} style={{ maxHeight: 120, maxWidth: '100%', objectFit: 'cover' }} preview={false} /> : <Avatar size={48} style={{ backgroundColor: getMediaColor(item.mediaType) }}>{getMediaIcon(item.mediaType)}</Avatar>}<div style={{ position: 'absolute', top: 8, right: 8 }}><Tag color={getMediaColor(item.mediaType)} style={{ borderRadius: 12 }}>{item.mediaType}</Tag></div></div>} actions={[<Tooltip title="预览"><Button type="text" icon={<EyeOutlined />} onClick={() => handlePreview(item)} /></Tooltip>, <Tooltip title="编辑"><Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(item)} /></Tooltip>, <Tooltip title="删除"><Button type="text" icon={<DeleteOutlined />} onClick={() => handleDelete(item)} danger /></Tooltip>]}>
                  <div style={{ marginBottom: 8 }}><div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>情绪记录 #{item.emotionId}</div><div style={{ fontSize: 14, fontWeight: 600, color: '#262626' }}>文件 #{item.id}</div></div>
                  {item.content && <div style={{ marginBottom: 8 }}><div style={{ fontSize: 12, color: '#666', marginBottom: 4 }}>内容摘要</div><div style={{ fontSize: 13, color: '#595959', lineHeight: 1.4 }}>{item.content.length > 50 ? `${item.content.slice(0, 50)}...` : item.content}</div></div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <div style={{ fontSize: 12, color: '#666' }}>文件大小</div>
                    <div style={{ fontSize: 12, fontWeight: 600 }}>{formatFileSize(item.fileSize)}</div>
                  </div>
                  {item.duration && <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}><div style={{ fontSize: 12, color: '#666' }}>时长</div><div style={{ fontSize: 12, fontWeight: 600 }}>{item.duration}s</div></div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: 12, color: '#666' }}>处理状态</div>
                    <Tag color={item.processStatus === 'success' ? 'green' : item.processStatus === 'failed' ? 'red' : 'blue'} style={{ borderRadius: 8, fontSize: 11 }}>{item.processStatus === 'success' ? '成功' : item.processStatus === 'failed' ? '失败' : '处理中'}</Tag>
                  </div>
                  {item.createTime && <div style={{ fontSize: 11, color: '#999', marginTop: 8, textAlign: 'center' }}>{new Date(item.createTime).toLocaleDateString()}</div>}
                </Card>
              </Col>
            ))}
          </Row>
          {data.length === 0 && !loading && <div style={{ textAlign: 'center', padding: 60, color: '#999' }}><CloudUploadOutlined style={{ fontSize: 48, marginBottom: 16 }} /><div>暂无多模态数据</div></div>}
        </div>
        
        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 16, marginTop: 16, textAlign: 'center' }}>
          <Space>
            <Button onClick={() => handlePageChange(pagination.current - 1, pagination.pageSize)} disabled={pagination.current <= 1}>上一页</Button>
            <span>第 {pagination.current} 页，共 {Math.ceil(pagination.total / pagination.pageSize)} 页</span>
            <Button onClick={() => handlePageChange(pagination.current + 1, pagination.pageSize)} disabled={pagination.current >= Math.ceil(pagination.total / pagination.pageSize)}>下一页</Button>
          </Space>
        </div>
      </Card>

      <Modal open={modalVisible} title={editingRecord ? '编辑多模态数据' : '上传新数据'} onOk={handleModalOk} onCancel={() => setModalVisible(false)} confirmLoading={modalLoading} destroyOnClose width={700}>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="情绪记录ID" name="emotionId" rules={[{ required: true, message: '请输入情绪记录ID' }]}><InputNumber min={1} style={{ width: 200 }} placeholder="请输入情绪记录ID" /></Form.Item>
          <Form.Item label="数据类型" name="mediaType" rules={[{ required: true, message: '请选择类型' }]}><Select placeholder="请选择类型" style={{ width: 200 }}><Option value="text">📝 文本</Option><Option value="voice">🎤 语音</Option><Option value="face">😀 人脸</Option><Option value="video">🎥 视频</Option><Option value="image">🖼️ 图片</Option></Select></Form.Item>
        </Form>
        <Form form={modalForm} layout="inline" style={{ marginBottom: 16 }}>
          <Form.Item label="处理状态" name="processStatus"><Select allowClear placeholder="请选择处理状态" style={{ width: 200 }}><Option value="pending">🔄 处理中</Option><Option value="success">✅ 成功</Option><Option value="failed">❌ 失败</Option></Select></Form.Item>
        </Form>
        
        {!editingRecord && <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}><Form.Item label="文件上传"><Dragger name="file" action="/api/media/upload" onChange={handleUpload}><p className="ant-upload-drag-icon"><UploadOutlined style={{ fontSize: 48, color: '#1890ff' }} /></p><p className="ant-upload-text">点击或拖拽文件到此区域上传</p><p className="ant-upload-hint">支持单个或批量上传，支持图片、音频、视频文件</p></Dragger></Form.Item></Form>}
        
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="内容描述" name="content"><Input.TextArea rows={3} placeholder="可填写内容摘要或描述" /></Form.Item>
        </Form>
        
        <Form form={modalForm} layout="vertical" style={{ marginBottom: 16 }}>
          <Form.Item label="文件地址" name="fileUrl"><Input placeholder="请输入文件 URL" /></Form.Item>
        </Form>
        
        <Form form={modalForm} layout="inline">
          <Form.Item label="文件大小(字节)" name="fileSize"><InputNumber min={0} style={{ width: 200 }} placeholder="单位：字节" /></Form.Item>
          <Form.Item label="时长(秒)" name="duration"><InputNumber min={0} style={{ width: 200 }} placeholder="单位：秒" /></Form.Item>
        </Form>
      </Modal>
      
      <Modal open={previewVisible} title="数据预览" onCancel={() => setPreviewVisible(false)} footer={null} width={800}>
        {previewContent && (
          <div style={{ textAlign: 'center' }}>
            {previewContent.mediaType === 'image' && previewContent.fileUrl && <Image src={previewContent.fileUrl} style={{ maxWidth: '100%', maxHeight: 400 }} />}
            {previewContent.mediaType === 'video' && previewContent.fileUrl && <video controls style={{ maxWidth: '100%', maxHeight: 400 }}><source src={previewContent.fileUrl} /></video>}
            {previewContent.mediaType === 'voice' && previewContent.fileUrl && <audio controls style={{ width: '100%' }}><source src={previewContent.fileUrl} /></audio>}
            {previewContent.mediaType === 'text' && <div style={{ padding: 20, background: '#f9f9f9', borderRadius: 8, textAlign: 'left', lineHeight: 1.6 }}>{previewContent.content || '暂无文本内容'}</div>}
            {previewContent.mediaType === 'face' && <div style={{ padding: 40, color: '#999' }}><UserOutlined style={{ fontSize: 48, marginBottom: 16 }} /><div>人脸数据预览</div></div>}
            <div style={{ marginTop: 16, padding: 16, background: '#f0f0f0', borderRadius: 8, textAlign: 'left' }}>
              <Row gutter={16}>
                <Col span={12}><strong>文件ID:</strong> {previewContent.id}</Col>
                <Col span={12}><strong>情绪记录ID:</strong> {previewContent.emotionId}</Col>
                <Col span={12}><strong>文件大小:</strong> {formatFileSize(previewContent.fileSize)}</Col>
                <Col span={12}><strong>处理状态:</strong> <Tag color={previewContent.processStatus === 'success' ? 'green' : previewContent.processStatus === 'failed' ? 'red' : 'blue'}>{previewContent.processStatus}</Tag></Col>
              </Row>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default MediaPage;
