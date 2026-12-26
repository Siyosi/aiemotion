const express = require('express');
const jwt = require('jsonwebtoken');
const { executeQuery } = require('../config/database');
const crypto = require('crypto');
// 未配置 JWT_SECRET 时生成临时密钥（重启后已登录状态失效）；正式部署请在 .env 中设置。
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');

const router = express.Router();

// 健康检查端点
router.get('/health', async (req, res) => {
  try {
    // 测试数据库连接
    const testResult = await executeQuery('SELECT 1 as test');
    res.json({
      success: true,
      message: '服务正常',
      data: { server: '运行中', database: testResult.length > 0 ? '已连接' : '未连接', timestamp: new Date().toISOString() }
    });
  } catch (error) {
    console.error('健康检查失败:', error);
    res.status(500).json({
      success: false,
      message: '服务异常',
      data: { server: '运行中', database: '连接失败', error: error.message, timestamp: new Date().toISOString() }
    });
  }
});

// 用户注册
router.post('/register', async (req, res) => {
  try {
    console.log('收到注册请求:', req.body);
    const { username, password, name, email, role = 'user' } = req.body;
    // 验证必需字段
    if (!username || !password || !name || !email) {
      console.log('注册失败: 缺少必需字段');
      return res.status(400).json({ success: false, message: '用户名、密码、姓名和邮箱不能为空' });
    }
    // 验证字段格式
    if (typeof username !== 'string' || typeof password !== 'string' || typeof name !== 'string' || typeof email !== 'string') {
      console.log('注册失败: 字段格式错误');
      return res.status(400).json({ success: false, message: '所有字段必须是字符串格式' });
    }
    // 验证邮箱格式
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log('注册失败: 邮箱格式错误');
      return res.status(400).json({ success: false, message: '邮箱格式不正确' });
    }
    // 验证密码长度
    if (password.length < 6) {
      console.log('注册失败: 密码太短');
      return res.status(400).json({ success: false, message: '密码至少6个字符' });
    }
    
    console.log('检查用户名和邮箱是否已存在');
    // 检查用户名是否已存在
    const existingUser = await executeQuery('SELECT id, username, email FROM users WHERE username = ? OR email = ?', [username, email]);
    if (existingUser.length > 0) {
      const existing = existingUser[0];
      const message = existing.username === username ? '用户名已存在' : '邮箱已存在';
      console.log('注册失败:', message);
      return res.status(400).json({ success: false, message });
    }
    console.log('开始创建用户');
    // 直接存储明文密码（不推荐用于生产环境）
    // 创建用户
    const result = await executeQuery('INSERT INTO users (username, password, name, email, role, status, createtime) VALUES (?, ?, ?, ?, ?, ?, NOW())', [username, password, name, email, role, 'active']);
    console.log('用户创建成功, ID:', result.insertId);
    res.status(201).json({ success: true, message: '用户注册成功', data: { id: result.insertId } });
  } catch (error) {
    console.error('用户注册失败:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({
      success: false,
      message: '服务器内部错误，请稍后再试',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 用户登录
router.post('/login', async (req, res) => {
  try {
    console.log('收到登录请求:', req.body);
    const { username, password } = req.body;
    // 验证输入参数
    if (!username || !password) {
      console.log('登录失败: 缺少用户名或密码');
      return res.status(400).json({ success: false, message: '用户名和密码不能为空' });
    }
    // 验证参数格式
    if (typeof username !== 'string' || typeof password !== 'string') {
      console.log('登录失败: 参数格式错误');
      return res.status(400).json({ success: false, message: '用户名和密码必须是字符串' });
    }
    console.log('开始查找用户:', username);
    // 查找用户
    const users = await executeQuery('SELECT id, username, password, name, email, phone, role, status FROM users WHERE username = ?', [username]);
    console.log('用户查询结果:', users.length > 0 ? '找到用户' : '未找到用户');
    if (users.length === 0) {
      console.log('登录失败: 用户不存在');
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
    
    const user = users[0];
    console.log('用户信息:', { id: user.id, username: user.username, status: user.status, role: user.role });
    // 检查用户状态
    if (user.status !== 'active') {
      console.log('登录失败: 用户账户被禁用');
      return res.status(401).json({ success: false, message: '用户账户已被禁用' });
    }
    // 验证密码（明文对比）
    if (password !== user.password) {
      console.log('登录失败: 密码错误');
      return res.status(401).json({ success: false, message: '用户名或密码错误' });
    }
    console.log('密码验证成功，生成Token');
    // 生成JWT token
    const token = jwt.sign({ userId: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    // 返回用户信息（不包含密码）
    const { password: _, ...userInfo } = user;
    console.log('登录成功:', userInfo.username);
    res.json({ success: true, message: '登录成功', data: { token, user: userInfo } });
  } catch (error) {
    console.error('用户登录失败:', error);
    console.error('错误堆栈:', error.stack);
    res.status(500).json({
      success: false,
      message: '服务器内部错误，请稍后再试',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// 获取用户信息
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const users = await executeQuery('SELECT id, username, name, email, phone, role, status, createtime FROM users WHERE id = ?', [req.user.userId]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }
    res.json({ success: true, data: users[0] });
  } catch (error) {
    console.error('获取用户信息失败:', error);
    res.status(500).json({ success: false, message: '获取用户信息失败', error: error.message });
  }
});

// 更新用户信息
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { name, email, phone } = req.body;
    if (!name || !email) {
      return res.status(400).json({ success: false, message: '姓名和邮箱不能为空' });
    }
    // 检查邮箱是否被其他用户使用
    const existingUser = await executeQuery('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.userId]);
    if (existingUser.length > 0) {
      return res.status(400).json({ success: false, message: '该邮箱已被其他用户使用' });
    }
    await executeQuery('UPDATE users SET name = ?, email = ?, phone = ? WHERE id = ?', [name, email, phone || null, req.user.userId]);
    res.json({ success: true, message: '用户信息更新成功' });
  } catch (error) {
    console.error('更新用户信息失败:', error);
    res.status(500).json({ success: false, message: '更新用户信息失败', error: error.message });
  }
});

// 修改密码
router.put('/change-password', authenticateToken, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      return res.status(400).json({ success: false, message: '旧密码和新密码不能为空' });
    }
    // 获取当前密码
    const users = await executeQuery('SELECT password FROM users WHERE id = ?', [req.user.userId]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: '用户不存在' });
    }
    // 验证旧密码（明文对比）
    if (oldPassword !== users[0].password) {
      return res.status(400).json({ success: false, message: '旧密码不正确' });
    }
    // 更新密码（明文存储）
    await executeQuery('UPDATE users SET password = ? WHERE id = ?', [newPassword, req.user.userId]);
    res.json({ success: true, message: '密码修改成功' });
  } catch (error) {
    console.error('修改密码失败:', error);
    res.status(500).json({ success: false, message: '修改密码失败', error: error.message });
  }
});

// JWT 认证中间件
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ success: false, message: '访问令牌不存在' });
  }
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ success: false, message: '访问令牌无效' });
    }
    req.user = user;
    next();
  });
}

module.exports = router;
module.exports.authenticateToken = authenticateToken;
