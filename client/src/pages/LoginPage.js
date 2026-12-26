import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Form, Input, Button, Card, Typography, message, Space, Divider } from 'antd';
import { UserOutlined, LockOutlined, LoginOutlined } from '@ant-design/icons';
import { useAuth } from '../contexts/AuthContext';

const { Title, Paragraph } = Typography;

const LoginPage = () => {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuth();

  // 如果已登录，跳转到首页
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/app/home');
    }
  }, [isAuthenticated, navigate]);

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const result = await login(values);
      if (result.success) {
        navigate('/app/home');
      }
    } catch (error) {
      console.error('登录失败:', error);
    } finally {
      setLoading(false);
    }
  };


  const containerStyle = { minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' };
  const cardStyle = { width: 420, maxWidth: '90vw', boxShadow: '0 8px 32px rgba(0,0,0,0.1)', borderRadius: 16, border: 'none' };
  const titleStyle = { color: '#1a1a1a', marginBottom: 8, fontWeight: 600, fontSize: '26px' };
  const inputStyle = { borderRadius: 8, height: 46 };
  const buttonStyle = { height: 46, fontSize: 16, fontWeight: 500, borderRadius: 8, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' };

  return (
    <div style={containerStyle}>
      <Card style={cardStyle} bodyStyle={{ padding: 40 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>🧠💙</div>
          <Title level={2} style={titleStyle}>情绪识别陪伴系统</Title>
          <Paragraph type="secondary" style={{ fontSize: 14, margin: 0 }}>智能情绪管理 · 心理健康关怀 · 虚拟陪伴服务</Paragraph>
        </div>

        <Form name="login" onFinish={onFinish} autoComplete="off" size="large">
          <Form.Item name="username" rules={[{ required: true, message: '请输入用户名' }, { min: 3, message: '用户名至少3个字符' }]}>
            <Input prefix={<UserOutlined />} placeholder="用户名" style={inputStyle} />
          </Form.Item>

          <Form.Item name="password" rules={[{ required: true, message: '请输入密码' }, { min: 6, message: '密码至少6个字符' }]}>
            <Input.Password prefix={<LockOutlined />} placeholder="密码" style={inputStyle} />
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block icon={<LoginOutlined />} style={buttonStyle}>登录</Button>
          </Form.Item>
        </Form>

        {process.env.NODE_ENV === 'production' && !process.env.REACT_APP_API_URL && (
          <Paragraph type="secondary" style={{ textAlign: 'center', marginTop: 16, marginBottom: 0 }}>
            在线演示账号：admin / 123456
          </Paragraph>
        )}

        <div style={{ textAlign: 'center', marginTop: 16 }}>
          <Space split={<Divider type="vertical" />}>
            <Link to="/register" style={{ color: '#667eea', fontSize: 14 }}>注册账户</Link>
            <a href="#" style={{ color: '#999', fontSize: 14 }}>忘记密码</a>
          </Space>
        </div>
      </Card>
    </div>
  );
};

export default LoginPage;
