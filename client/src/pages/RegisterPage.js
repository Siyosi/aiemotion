import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Space, Select } from 'antd';
import { UserOutlined, LockOutlined, MailOutlined, TeamOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph } = Typography;
const { Option } = Select;

const RegisterPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const result = await register(values);
      if (result.success) {
        message.success('注册成功，请登录');
        navigate('/login');
      }
    } catch (error) {
      console.error('注册失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const containerStyle = { minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' };
  const cardStyle = { width: 500, maxWidth: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.1)', borderRadius: 16, border: 'none' };
  const titleStyle = { color: '#1a1a1a', marginBottom: 8, fontWeight: 600, fontSize: '26px' };
  const inputStyle = { borderRadius: 8, height: 44 };
  const buttonStyle = { height: 48, fontSize: 16, fontWeight: 600, borderRadius: 8, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', marginTop: 8 };

  return (
    <div style={containerStyle}>
      <Card style={cardStyle} bodyStyle={{ padding: 36 }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🧠💙</div>
          <Title level={2} style={titleStyle}>注册新账户</Title>
          <Paragraph type="secondary" style={{ fontSize: 14, margin: 0 }}>加入情绪识别陪伴系统</Paragraph>
        </div>

        <Form
          name="register"
          onFinish={onFinish}
          autoComplete="off"
          size="large"
          labelCol={{ span: 6 }}
          wrapperCol={{ span: 18 }}
        >
          <Form.Item label="用户名" name="username" rules={[{ required: true, message: '请输入用户名' }, { min: 3, message: '用户名至少3个字符' }, { max: 20, message: '用户名最多20个字符' }, { pattern: /^[a-zA-Z0-9_]+$/, message: '只能包含字母、数字和下划线' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名" style={inputStyle} />
          </Form.Item>

          <Form.Item label="姓名" name="name" rules={[{ required: true, message: '请输入姓名' }, { max: 50, message: '姓名最多50个字符' }]}>
            <Input prefix={<UserOutlined />} placeholder="真实姓名" style={inputStyle} />
          </Form.Item>

          <Form.Item label="邮箱" name="email" rules={[{ required: true, message: '请输入邮箱' }, { type: 'email', message: '请输入有效的邮箱地址' }]}>
            <Input prefix={<MailOutlined />} placeholder="邮箱地址" style={inputStyle} />
          </Form.Item>

          <Form.Item label="用户角色" name="role" initialValue="user" rules={[{ required: true, message: '请选择用户角色' }]}>
            <Select placeholder="选择角色" style={inputStyle}>
              <Option value="user">普通用户</Option>
              <Option value="expert">专家用户</Option>
            </Select>
          </Form.Item>

          <Form.Item label="密码" name="password" rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6个字符' }, { max: 50, message: '密码最多50个字符' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" style={inputStyle} />
          </Form.Item>

          <Form.Item label="确认密码" name="confirmPassword" dependencies={['password']} rules={[{ required: true, message: '请确认密码' }, ({ getFieldValue }) => ({ validator(_, value) { if (!value || getFieldValue('password') === value) { return Promise.resolve(); } return Promise.reject(new Error('两次输入的密码不一致')); } }) ]}>
            <Input.Password prefix={<LockOutlined />} placeholder="确认密码" style={inputStyle} />
          </Form.Item>

          <Form.Item wrapperCol={{ span: 24 }}>
            <Button type="primary" htmlType="submit" loading={loading} block style={buttonStyle}>立即注册</Button>
          </Form.Item>
        </Form>

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Space>
            <span style={{ color: '#666', fontSize: 14 }}>已有账户？</span>
            <Link to="/login" style={{ color: '#667eea', fontSize: 14 }}>立即登录</Link>
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default RegisterPage;
