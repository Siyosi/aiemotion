import React, { useState, useEffect } from 'react';
import { Card, Row, Col, Tabs, Form, Input, Button, Avatar, Descriptions, Divider, Tag, message, Upload, Modal } from 'antd';
import { UserOutlined, MailOutlined, PhoneOutlined, SafetyOutlined, EditOutlined, CameraOutlined, CalendarOutlined, CrownOutlined } from '@ant-design/icons';
import { authAPI } from '../../utils/api';

const UserCenter = () => {
  const [loading, setLoading] = useState(false);
  const [userInfo, setUserInfo] = useState(null);
  const [profileForm] = Form.useForm();
  const [passwordForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState('1');

  // 获取用户信息
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      const res = await authAPI.getProfile();
      if (res.data.success) {
        const data = res.data.data;
        setUserInfo(data);
        profileForm.setFieldsValue({
          name: data.name,
          email: data.email,
          phone: data.phone
        });
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
      message.error('获取用户信息失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []);

  // 更新基本资料
  const handleUpdateProfile = async (values) => {
    try {
      setLoading(true);
      await authAPI.updateProfile(values);
      message.success('个人资料更新成功');
      fetchUserProfile(); // 刷新数据
    } catch (error) {
      console.error('更新失败:', error);
      message.error(error.response?.data?.message || '更新失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 修改密码
  const handleChangePassword = async (values) => {
    try {
      setLoading(true);
      await authAPI.changePassword({
        oldPassword: values.oldPassword,
        newPassword: values.newPassword
      });
      message.success('密码修改成功，下次登录请使用新密码');
      passwordForm.resetFields();
    } catch (error) {
      console.error('修改密码失败:', error);
      message.error(error.response?.data?.message || '密码修改失败');
    } finally {
      setLoading(false);
    }
  };

  // 角色颜色映射
  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return '#f50';
      case 'therapist': return '#108ee9';
      case 'user': return '#87d068';
      default: return 'default';
    }
  };

  // 角色名称映射
  const getRoleName = (role) => {
    switch (role) {
      case 'admin': return '管理员';
      case 'therapist': return '咨询师';
      case 'user': return '普通用户';
      default: return '未知角色';
    }
  };

  return (
    <div style={{ padding: 24, background: '#f0f2f5', minHeight: '100vh' }}>
      <Row gutter={24}>
        {/* 左侧个人概览 */}
        <Col xs={24} md={8} lg={7}>
          <Card
            bordered={false}
            style={{ marginBottom: 24, textAlign: 'center', borderRadius: 8, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
          >
            <div style={{ marginBottom: 20, position: 'relative', display: 'inline-block' }}>
              <Avatar
                size={120}
                icon={<UserOutlined />}
                src={userInfo?.avatar}
                style={{ backgroundColor: '#1890ff', border: '4px solid #fff', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}
              />
              <div style={{ 
                position: 'absolute', 
                bottom: 0, 
                right: 0, 
                background: '#fff', 
                borderRadius: '50%', 
                padding: 6, 
                cursor: 'pointer',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)' 
              }}>
                <CameraOutlined style={{ color: '#666', fontSize: 18 }} />
              </div>
            </div>
            
            <h2 style={{ marginBottom: 4, color: '#262626', fontWeight: 600 }}>{userInfo?.name || userInfo?.username}</h2>
            <div style={{ marginBottom: 16 }}>
              <Tag color={getRoleColor(userInfo?.role)} icon={<CrownOutlined />}>
                {getRoleName(userInfo?.role)}
              </Tag>
            </div>

            <Divider />

            <Descriptions column={1} size="small" style={{ textAlign: 'left', padding: '0 12px' }}>
              <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}><UserOutlined /> 用户名</span>}>
                {userInfo?.username}
              </Descriptions.Item>
              <Descriptions.Item label={<span style={{ color: '#8c8c8c' }}><CalendarOutlined /> 注册时间</span>}>
                {userInfo?.createtime ? new Date(userInfo.createtime).toLocaleDateString() : '-'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* 右侧功能区 */}
        <Col xs={24} md={16} lg={17}>
          <Card
            bordered={false}
            style={{ borderRadius: 8, minHeight: 500, boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}
          >
            <Tabs 
              activeKey={activeTab} 
              onChange={setActiveTab}
              items={[
                {
                  key: '1',
                  label: (
                    <span>
                      <UserOutlined />
                      基本资料
                    </span>
                  ),
                  children: (
                    <div style={{ maxWidth: 600, padding: '24px 0' }}>
                      <h3 style={{ marginBottom: 24, color: '#262626', borderLeft: '4px solid #1890ff', paddingLeft: 12 }}>编辑个人信息</h3>
                      <Form
                        form={profileForm}
                        layout="vertical"
                        onFinish={handleUpdateProfile}
                      >
                        <Form.Item
                          label="姓名 / 昵称"
                          name="name"
                          rules={[{ required: true, message: '请输入您的姓名或昵称' }]}
                        >
                          <Input prefix={<UserOutlined style={{ color: '#bfbfbf' }} />} placeholder="请输入姓名" size="large" />
                        </Form.Item>

                        <Form.Item
                          label="电子邮箱"
                          name="email"
                          rules={[
                            { required: true, message: '请输入电子邮箱' },
                            { type: 'email', message: '请输入有效的邮箱地址' }
                          ]}
                        >
                          <Input prefix={<MailOutlined style={{ color: '#bfbfbf' }} />} placeholder="请输入邮箱" size="large" />
                        </Form.Item>

                        <Form.Item
                          label="手机号码"
                          name="phone"
                          rules={[{ pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号码' }]}
                        >
                          <Input prefix={<PhoneOutlined style={{ color: '#bfbfbf' }} />} placeholder="请输入手机号码" size="large" />
                        </Form.Item>

                        <Form.Item style={{ marginTop: 32 }}>
                          <Button type="primary" htmlType="submit" loading={loading} icon={<EditOutlined />} size="large">
                            保存修改
                          </Button>
                        </Form.Item>
                      </Form>
                    </div>
                  )
                },
                {
                  key: '2',
                  label: (
                    <span>
                      <SafetyOutlined />
                      安全设置
                    </span>
                  ),
                  children: (
                    <div style={{ maxWidth: 600, padding: '24px 0' }}>
                      <h3 style={{ marginBottom: 24, color: '#262626', borderLeft: '4px solid #52c41a', paddingLeft: 12 }}>修改登录密码</h3>
                      <Form
                        form={passwordForm}
                        layout="vertical"
                        onFinish={handleChangePassword}
                      >
                        <Form.Item
                          label="当前密码"
                          name="oldPassword"
                          rules={[{ required: true, message: '请输入当前密码' }]}
                        >
                          <Input.Password placeholder="请输入当前密码" size="large" />
                        </Form.Item>

                        <Form.Item
                          label="新密码"
                          name="newPassword"
                          rules={[
                            { required: true, message: '请输入新密码' },
                            { min: 6, message: '密码长度不能少于6位' }
                          ]}
                        >
                          <Input.Password placeholder="请输入新密码" size="large" />
                        </Form.Item>

                        <Form.Item
                          label="确认新密码"
                          name="confirmPassword"
                          dependencies={['newPassword']}
                          rules={[
                            { required: true, message: '请确认新密码' },
                            ({ getFieldValue }) => ({
                              validator(_, value) {
                                if (!value || getFieldValue('newPassword') === value) {
                                  return Promise.resolve();
                                }
                                return Promise.reject(new Error('两次输入的密码不一致'));
                              },
                            }),
                          ]}
                        >
                          <Input.Password placeholder="请再次输入新密码" size="large" />
                        </Form.Item>

                        <Form.Item style={{ marginTop: 32 }}>
                          <Button type="primary" htmlType="submit" loading={loading} style={{ background: '#52c41a', borderColor: '#52c41a' }} size="large">
                            修改密码
                          </Button>
                        </Form.Item>
                      </Form>
                    </div>
                  )
                }
              ]}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default UserCenter;
