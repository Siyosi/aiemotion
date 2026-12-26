import React, { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Progress, Tag, Timeline, Empty, Spin } from 'antd';
import { UserOutlined, HeartOutlined, FileTextOutlined, TagOutlined, RiseOutlined, SmileOutlined, ClockCircleOutlined, LineChartOutlined } from '@ant-design/icons';
import { dashboardAPI } from '../utils/api';
import { useAuth } from '../contexts/AuthContext';

const HomePage = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({});
  const [emotionDist, setEmotionDist] = useState([]);
  const [emotionTrend, setEmotionTrend] = useState([]);
  const [mediaStats, setMediaStats] = useState([]);
  const [topTags, setTopTags] = useState([]);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [overviewRes, distRes, trendRes, mediaRes, tagsRes, activityRes] = await Promise.all([
        dashboardAPI.getOverview(),
        dashboardAPI.getEmotionDistribution(),
        dashboardAPI.getEmotionTrend(),
        dashboardAPI.getMediaStats(),
        dashboardAPI.getTopTags(),
        dashboardAPI.getRecentActivities()
      ]);
      
      if (overviewRes.data.success) setOverview(overviewRes.data.data);
      if (distRes.data.success) setEmotionDist(distRes.data.data);
      if (trendRes.data.success) setEmotionTrend(trendRes.data.data);
      if (mediaRes.data.success) setMediaStats(mediaRes.data.data);
      if (tagsRes.data.success) setTopTags(tagsRes.data.data);
      if (activityRes.data.success) setRecentActivities(activityRes.data.data);
    } catch (error) {
      console.error('加载数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmotionIcon = (type) => {
    const icons = {
      joy: '😊',
      happy: '😄',
      sad: '😢',
      angry: '😠',
      fear: '😨',
      surprise: '😲',
      neutral: '😐',
      stress: '😰',
      anxiety: '😟'
    };
    return icons[type] || '😐';
  };

  const getEmotionColor = (type) => {
    const colors = {
      joy: '#52c41a',
      happy: '#52c41a',
      sad: '#1890ff',
      angry: '#ff4d4f',
      fear: '#722ed1',
      surprise: '#fa8c16',
      neutral: '#8c8c8c',
      stress: '#f5222d',
      anxiety: '#9254de'
    };
    return colors[type] || '#1890ff';
  };

  const getMediaIcon = (type) => {
    const icons = {
      text: '📝',
      voice: '🎤',
      image: '🖼️',
      video: '🎥',
      face: '😀'
    };
    return icons[type] || '📄';
  };

  const loadingStyle = { display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' };
  const containerStyle = { padding: 20, background: '#f0f2f5', minHeight: '100vh' };
  const cardStyle = { borderRadius: 8 };
  const statValueStyle = { color: '#fff', fontSize: 32, fontWeight: 600 };
  const statDescStyle = { color: 'rgba(255,255,255,0.9)', fontSize: 12, marginTop: 8 };

  if (loading) {
    return (
      <div style={loadingStyle}>
        <Spin size="large" tip="加载中..." />
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ ...cardStyle, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Statistic title={<span style={{ color: '#fff' }}>情绪记录</span>} value={overview.totalEmotions || 0} prefix={<HeartOutlined />} valueStyle={statValueStyle} suffix="条" />
            <div style={statDescStyle}>累计情绪数据</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ ...cardStyle, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
            <Statistic title={<span style={{ color: '#fff' }}>用户总数</span>} value={overview.totalUsers || 0} prefix={<UserOutlined />} valueStyle={statValueStyle} suffix="人" />
            <div style={statDescStyle}>系统注册用户</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ ...cardStyle, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
            <Statistic title={<span style={{ color: '#fff' }}>多模态数据</span>} value={overview.totalMedia || 0} prefix={<FileTextOutlined />} valueStyle={statValueStyle} suffix="份" />
            <div style={statDescStyle}>文本/语音/图像</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} style={{ ...cardStyle, background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' }}>
            <Statistic title={<span style={{ color: '#fff' }}>今日记录</span>} value={overview.todayEmotions || 0} prefix={<RiseOutlined />} valueStyle={statValueStyle} suffix="条" />
            <div style={statDescStyle}>今日新增数据</div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title={<span><SmileOutlined style={{ marginRight: 8, color: '#1890ff' }} />情绪类型分布</span>} bordered={false} style={{ ...cardStyle, height: 400 }}>
            <div style={{ height: '320px', overflowY: 'auto' }}>
              {emotionDist.length > 0 ? (
                emotionDist.map((item, index) => (
                  <div key={index} style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '14px' }}>
                        <span style={{ fontSize: 20, marginRight: 8 }}>{getEmotionIcon(item.type)}</span>
                        {item.type}
                      </span>
                      <span style={{ fontSize: 14, fontWeight: 600, color: getEmotionColor(item.type) }}>
                        {item.count}
                      </span>
                    </div>
                    <Progress percent={Math.round((item.count / emotionDist[0].count) * 100)} strokeColor={getEmotionColor(item.type)} showInfo={false} />
                  </div>
                ))
              ) : (
                <Empty description="暂无数据" />
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title={<span><FileTextOutlined style={{ marginRight: 8, color: '#fa8c16' }} />多模态数据分析</span>} bordered={false} style={{ ...cardStyle, height: 400 }}>
            <div style={{ height: '320px', overflowY: 'auto' }}>
              {mediaStats.length > 0 ? (
                mediaStats.map((item, index) => (
                  <div key={index} style={{ marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '14px' }}>
                        <span style={{ fontSize: 20, marginRight: 8 }}>{getMediaIcon(item.mediaType)}</span>
                        {item.mediaType}
                      </span>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{item.count}</span>
                    </div>
                    <Progress percent={Math.round((item.count / mediaStats.reduce((sum, m) => sum + m.count, 0)) * 100)} showInfo={false} />
                  </div>
                ))
              ) : (
                <Empty description="暂无数据" />
              )}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title={<span><TagOutlined style={{ marginRight: 8, color: '#722ed1' }} />热门情绪标签</span>} bordered={false} style={{ ...cardStyle, height: 400 }}>
            <div style={{ height: '320px', overflowY: 'auto' }}>
              {topTags.length > 0 ? (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                  {topTags.map((tag) => (
                    <Tag key={tag.id} color={tag.color || '#1890ff'} style={{ fontSize: '14px', padding: '6px 14px', borderRadius: '16px', border: 'none' }}>
                      {tag.name} ({tag.useCount})
                    </Tag>
                  ))}
                </div>
              ) : (
                <Empty description="暂无数据" />
              )}
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card title={<span><ClockCircleOutlined style={{ marginRight: 8, color: '#13c2c2' }} />最近活动</span>} bordered={false} style={{ ...cardStyle, height: 400 }}>
            <div style={{ height: '320px', overflowY: 'auto' }}>
              {recentActivities.length > 0 ? (
                <Timeline>
                  {recentActivities.map((activity) => (
                    <Timeline.Item key={activity.id} color={getEmotionColor(activity.type)}>
                      <div style={{ fontSize: '13px' }}>
                        <span style={{ fontWeight: 600 }}>用户 #{activity.userId}</span>
                        <span style={{ margin: '0 8px' }}>记录了</span>
                        <Tag color={getEmotionColor(activity.type)} style={{ borderRadius: '4px' }}>
                          {getEmotionIcon(activity.type)} {activity.type}
                        </Tag>
                      </div>
                      <div style={{ fontSize: '12px', color: '#8c8c8c', marginTop: '4px' }}>
                        强度: {activity.intensity || 0} | {new Date(activity.recordTime).toLocaleString()}
                      </div>
                    </Timeline.Item>
                  ))}
                </Timeline>
              ) : (
                <Empty description="暂无数据" />
              )}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: '16px' }}>
        <Col xs={24}>
          <Card title={<span><LineChartOutlined style={{ marginRight: '8px', color: '#1890ff' }} />情绪趋势分析（近30天）</span>} bordered={false} style={{ borderRadius: '8px' }}>
            <div style={{ height: '300px', overflowX: 'auto' }}>
              {emotionTrend.length > 0 ? (
                <div style={{ display: 'flex', alignItems: 'flex-end', height: '260px', gap: '8px', minWidth: `${emotionTrend.length * 40}px` }}>
                  {emotionTrend.map((item, index) => {
                    const maxCount = Math.max(...emotionTrend.map(t => t.count));
                    const height = (item.count / maxCount) * 200;
                    return (
                      <div key={index} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: '32px' }}>
                        <div style={{ fontSize: '12px', fontWeight: 600, marginBottom: '4px', color: '#262626' }}>
                          {item.count}
                        </div>
                        <div style={{ width: '100%', height: `${height}px`, background: 'linear-gradient(to top, #1890ff, #69c0ff)', borderRadius: '4px 4px 0 0', transition: 'height 0.3s' }} />
                        <div style={{ fontSize: '11px', color: '#8c8c8c', marginTop: '8px', transform: 'rotate(-45deg)', transformOrigin: 'left', whiteSpace: 'nowrap' }}>
                          {new Date(item.date).toLocaleDateString('zh-CN', { month: 'numeric', day: 'numeric' })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty description="暂无数据" />
              )}
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default HomePage;
