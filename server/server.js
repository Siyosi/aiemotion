const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const bodyParser = require('body-parser');
require('dotenv').config();

// 导入数据库配置
const { testConnection } = require('./config/database');

const app = express();
const PORT = process.env.PORT || 5001;

// 中间件
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 路由
app.use('/api/auth', require('./routes/auth'));
app.use('/api/dashboard', require('./routes/dashboard'));

// 情绪识别相关路由（按前端页面拆分）
app.use('/api/emotions', require('./routes/EmotionRecognition/emotions'));
app.use('/api/media', require('./routes/EmotionRecognition/media'));
app.use('/api/emotion-tags', require('./routes/EmotionRecognition/emotionTags'));
app.use('/api/user-tags', require('./routes/EmotionRecognition/userTags'));
app.use('/api/trends', require('./routes/EmotionRecognition/trends'));

// 虚拟陪伴模块路由
app.use('/api/roles', require('./routes/Companion/roles'));
app.use('/api/sessions', require('./routes/Companion/sessions'));
app.use('/api/messages', require('./routes/Companion/messages'));

// 心理健康模块路由
app.use('/api/assessments', require('./routes/Mental/assessments'));
app.use('/api/reminders', require('./routes/Mental/reminders'));
app.use('/api/diaries', require('./routes/Mental/diaries'));

// 资源板块路由
app.use('/api/resources', require('./routes/Resource/resources'));
app.use('/api/collections', require('./routes/Resource/collections'));

// 系统管理 - 模型配置路由
app.use('/api/models', require('./routes/System/models'));

// 错误处理中间件
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: '服务器内部错误',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 404处理
app.use('*', (req, res) => {
  res.status(404).json({ 
    success: false, 
    message: '接口不存在' 
  });
});

// 启动服务器并测试数据库连接
async function startServer() {
  try {
    // 测试数据库连接
    console.log('正在测试数据库连接...');
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
      console.error('数据库连接失败，服务器将继续启动但可能无法正常工作');
    }
    
    // 启动服务器
    app.listen(PORT, () => {
      console.log(`\n========================================`);
      console.log(`🚀 服务器启动成功！`);
      console.log(`📍 端口: ${PORT}`);
      console.log(`🌍 环境: ${process.env.NODE_ENV}`);
      console.log(`📊 数据库状态: ${dbConnected ? '✅ 已连接' : '❌ 连接失败'}`);
      console.log(`🔗 API地址: http://localhost:${PORT}/api`);
      console.log(`========================================\n`);
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();
