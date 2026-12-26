import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { AuthProvider } from './contexts/AuthContext';
import Layout from './components/Layout/Layout';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import HomePage from './pages/HomePage';
// 个人中心模块
import UserCenter from './pages/UserCenter/UserCenter';
// 情绪识别模块
import EmotionPage from './pages/EmotionRecognition/Emotion';
import MediaPage from './pages/EmotionRecognition/Media';
import EmotionTagPage from './pages/EmotionRecognition/EmotionTag';
import UserTagPage from './pages/EmotionRecognition/UserTag';
import TrendPage from './pages/EmotionRecognition/Trend';
// 虚拟陪伴模块
import RolePage from './pages/Companion/Role';
import SessionPage from './pages/Companion/Session';
import MessagePage from './pages/Companion/Message';
// 心理健康模块
import AssessmentPage from './pages/Mental/Assessment';
import ReminderPage from './pages/Mental/Reminder';
import DiaryPage from './pages/Mental/Diary';
// 资源板块
import ResourceListPage from './pages/Resource/ResourceList';
import CollectionListPage from './pages/Resource/CollectionList';
// 系统管理
import ModelPage from './pages/System/Model';
import './App.css';
function App() {
  return (
    <ConfigProvider locale={zhCN}>
      <AuthProvider>
        <Router>
          <div className="App">
            <Routes>
              {/* 根路径重定向到登录页面 */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              
              {/* 认证页面 */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              
              {/* 主应用页面 */}
              <Route path="/app" element={<Layout />}>
                <Route index element={<Navigate to="/app/home" replace />} />
                <Route path="home" element={<HomePage />} />
                
                {/* 个人中心模块 */}
                <Route path="user-center">
                  <Route index element={<UserCenter />} />
                </Route>
                
                {/* 情绪识别模块 */}
                <Route path="emotion-recognition">
                  <Route path="emotions" element={<EmotionPage />} />
                  <Route path="media" element={<MediaPage />} />
                  <Route path="emotion-tags" element={<EmotionTagPage />} />
                  <Route path="user-tags" element={<UserTagPage />} />
                  <Route path="trends" element={<TrendPage />} />
                </Route>

                {/* 虚拟陪伴模块 */}
                <Route path="companion">
                  <Route path="roles" element={<RolePage />} />
                  <Route path="sessions" element={<SessionPage />} />
                  <Route path="messages" element={<MessagePage />} />
                </Route>

                {/* 心理健康模块 */}
                <Route path="mental">
                  <Route path="assessments" element={<AssessmentPage />} />
                  <Route path="reminders" element={<ReminderPage />} />
                  <Route path="diaries" element={<DiaryPage />} />
                </Route>

                {/* 资源板块 */}
                <Route path="resource">
                  <Route path="resources" element={<ResourceListPage />} />
                  <Route path="collections" element={<CollectionListPage />} />
                </Route>

                {/* 系统管理 */}
                <Route path="system">
                  <Route path="models" element={<ModelPage />} />
                </Route>
              </Route>
              
              {/* 404 重定向到登录页面 */}
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ConfigProvider>
  );
}

export default App;
