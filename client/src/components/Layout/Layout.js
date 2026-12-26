import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Layout as AntLayout,
  Menu,
  Breadcrumb,
  Avatar,
  Dropdown,
  Button,
  Space,
  theme,
  message
} from 'antd';
import {
  MenuFoldOutlined, MenuUnfoldOutlined, HomeOutlined, DatabaseOutlined, SyncOutlined,
  BookOutlined, CoffeeOutlined, UserOutlined, BarChartOutlined, LogoutOutlined, SettingOutlined,
  TagsOutlined, FileTextOutlined, ExperimentOutlined, MedicineBoxOutlined, SearchOutlined,
  LineChartOutlined, PieChartOutlined, DashboardOutlined, FundOutlined, DeploymentUnitOutlined,
} from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';

const { Header, Sider, Content } = AntLayout;

const Layout = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [breadcrumbItems, setBreadcrumbItems] = useState([]);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, isAuthenticated } = useAuth();
  const {
    token: { colorBgContainer, borderRadiusLG },
  } = theme.useToken();

  // 如果未认证，跳转到登录页
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  // 菜单配置
  const menuItems = [
    {
      key: '/app/home',
      icon: <HomeOutlined />,
      label: '首页',
    },
    {
      key: 'emotion-recognition',
      icon: <DeploymentUnitOutlined />,
      label: '情绪识别',
      children: [
        {
          key: '/app/emotion-recognition/emotions',
          label: '情绪记录',
        },
        {
          key: '/app/emotion-recognition/media',
          label: '多模态数据',
        },
        {
          key: '/app/emotion-recognition/emotion-tags',
          label: '情绪标签',
        },
        {
          key: '/app/emotion-recognition/user-tags',
          label: '用户标签关系',
        },
        {
          key: '/app/emotion-recognition/trends',
          label: '情绪趋势',
        },
      ],
    },
    {
      key: 'mental',
      icon: <MedicineBoxOutlined />,
      label: '心理健康关怀',
      children: [
        {
          key: '/app/mental/assessments',
          label: '心理评估',
        },
        {
          key: '/app/mental/reminders',
          label: '提醒任务',
        },
        {
          key: '/app/mental/diaries',
          label: '日记记录',
        },
      ],
    },
    {
      key: 'companion',
      icon: <CoffeeOutlined />,
      label: '虚拟情绪陪伴',
      children: [
        {
          key: '/app/companion/roles',
          label: '陪伴角色',
        },
        {
          key: '/app/companion/sessions',
          label: '对话会话',
        },
        {
          key: '/app/companion/messages',
          label: '对话消息',
        },
      ],
    },
    {
      key: 'resource',
      icon: <DatabaseOutlined />,
      label: '资源中心',
      children: [
        {
          key: '/app/resource/resources',
          label: '放松资源',
        },
        {
          key: '/app/resource/collections',
          label: '用户收藏',
        },
      ],
    },
    {
      key: 'system',
      icon: <SettingOutlined />,
      label: '系统管理',
      children: [
        {
          key: '/app/system/models',
          label: 'AI 模型配置',
        },
      ],
    },
    {
      key: '/app/user-center',
      icon: <UserOutlined />,
      label: '个人中心',
    },
  ];

  // 路径到面包屑的映射（仅保留现有路由）
  const pathToBreadcrumb = {
    '/app/home': [{ title: '首页（开发中）' }],
    '/app/emotion-recognition/emotions': [{ title: '情绪识别' }, { title: '情绪记录' }],
    '/app/emotion-recognition/media': [{ title: '情绪识别' }, { title: '多模态数据' }],
    '/app/emotion-recognition/emotion-tags': [{ title: '情绪识别' }, { title: '情绪标签' }],
    '/app/emotion-recognition/user-tags': [{ title: '情绪识别' }, { title: '用户标签关系' }],
    '/app/emotion-recognition/trends': [{ title: '情绪识别' }, { title: '情绪趋势' }],
    '/app/companion/roles': [{ title: '虚拟情绪陪伴' }, { title: '陪伴角色' }],
    '/app/companion/sessions': [{ title: '虚拟情绪陪伴' }, { title: '对话会话' }],
    '/app/companion/messages': [{ title: '虚拟情绪陪伴' }, { title: '对话消息' }],
    '/app/mental/assessments': [{ title: '心理健康关怀' }, { title: '心理评估' }],
    '/app/mental/reminders': [{ title: '心理健康关怀' }, { title: '提醒任务' }],
    '/app/mental/diaries': [{ title: '心理健康关怀' }, { title: '日记记录' }],
    '/app/resource/resources': [{ title: '资源中心' }, { title: '放松资源' }],
    '/app/resource/collections': [{ title: '资源中心' }, { title: '用户收藏' }],
    '/app/system/models': [{ title: '系统管理' }, { title: 'AI 模型配置' }],
    '/app/user-center': [{ title: '个人中心' }],
  };

  // 更新面包屑
  useEffect(() => {
    const items = pathToBreadcrumb[location.pathname] || [{ title: '未知页面' }];
    setBreadcrumbItems([{ title: <HomeOutlined /> }, ...items]);
  }, [location.pathname]);

  // 菜单点击处理
  const handleMenuClick = ({ key }) => {
    if (key.startsWith('/')) {
      navigate(key);
    }
  };

  // 用户菜单
  const userMenuItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: '个人信息',
      onClick: () => navigate('/app/user-center'),
    },
    {
      key: 'settings',
      icon: <SettingOutlined />,
      label: '设置',
      onClick: () => navigate('/app/user-center/settings'),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      onClick: handleLogout,
    },
  ];

  function handleLogout() {
    logout();
    message.success('已退出登录');
    navigate('/login');
  }

  // 获取当前选中的菜单项
  const getSelectedKeys = () => {
    const path = location.pathname;
    // 如果是精确匹配的路径，直接返回
    if (pathToBreadcrumb[path]) {
      return [path];
    }
    // 否则尝试匹配父路径
    const segments = path.split('/').filter(Boolean);
    for (let i = segments.length; i > 0; i--) {
      const testPath = '/' + segments.slice(0, i).join('/');
      if (pathToBreadcrumb[testPath]) {
        return [testPath];
      }
    }
    return [];
  };

  // 获取展开的菜单项（仅情绪识别需要展开）
  const getOpenKeys = () => {
    const path = location.pathname;
    const openKeys = [];

    if (path.startsWith('/app/emotion-recognition/')) {
      openKeys.push('emotion-recognition');
    }
    if (path.startsWith('/app/mental/')) {
      openKeys.push('mental');
    }
    if (path.startsWith('/app/companion/')) {
      openKeys.push('companion');
    }
    if (path.startsWith('/app/resource/')) {
      openKeys.push('resource');
    }
    if (path.startsWith('/app/system/')) {
      openKeys.push('system');
    }

    return openKeys;
  };

  if (!isAuthenticated) {
    return null; // 或者显示加载中
  }

  return (
    <AntLayout className="main-layout">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="main-sider"
        width={256}
      >
        <div className="demo-logo-vertical" style={{ 
          height: 64, 
          display: 'flex', 
          alignItems: 'center', 
          justifyContent: 'center',
          color: '#1890ff',
          fontSize: '18px',
          fontWeight: 'bold',
          letterSpacing: '1px',
          borderBottom: '1px solid #f0f0f0'
        }}>
          {collapsed ? '情绪' : '多模态情绪识别虚拟陪伴软件'}
        </div>
        <Menu
          theme="light"
          mode="inline"
          selectedKeys={getSelectedKeys()}
          defaultOpenKeys={getOpenKeys()}
          items={menuItems}
          onClick={handleMenuClick}
          style={{ borderRight: 0, fontSize: 18 }}
        />
      </Sider>
      
      <AntLayout>
        <Header
          className="main-header"
          style={{
            padding: 0,
            background: colorBgContainer,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <Button
                type="text"
                icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                onClick={() => setCollapsed(!collapsed)}
                style={{
                  fontSize: '16px',
                  width: 64,
                  height: 64,
                }}
              />
              <div style={{ marginTop: 12, fontSize: 26, fontWeight: 600 }}>
                <Breadcrumb
                  items={breadcrumbItems}
                />
              </div>
            </div>

            <Space>
              <span style={{ color: '#666', fontSize: 14 }}>
                欢迎回来，{user?.name || user?.username || '用户'}
              </span>
              <Dropdown
                menu={{ items: userMenuItems }}
                placement="bottomRight"
                trigger={['click']}
              >
                <Avatar
                  icon={<UserOutlined />}
                  src={user?.avatar}
                  style={{ cursor: 'pointer' }}
                />
              </Dropdown>
            </Space>
          </div>
        </Header>
        
        <Content
          style={{
            margin: 0,
          }}
        >
          <div
            className="main-content"
            style={{
              padding: 0,
              minHeight: 360,
              background: 'transparent',
              borderRadius: 0,
            }}
          >
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  );
};

export default Layout;
