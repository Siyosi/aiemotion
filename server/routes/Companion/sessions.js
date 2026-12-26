const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取对话会话列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
      roleId,
      sortField,
      sortOrder,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (userId) {
      whereConditions.push('userId = ?');
      params.push(parseInt(userId));
    }

    if (roleId) {
      whereConditions.push('roleId = ?');
      params.push(parseInt(roleId));
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Session ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const safeSortField = ['startTime', 'endTime', 'duration', 'id'].includes(sortField) ? sortField : 'startTime';
    const safeSortOrder = sortOrder === 'ascend' ? 'ASC' : 'DESC';

    const dataSql = `
      SELECT id, userId, roleId, startTime, endTime, duration, messageCount, avgEmotion, emotionChange, topics, satisfaction, status
      FROM Session
      ${whereClause}
      ORDER BY ${safeSortField} ${safeSortOrder}
      LIMIT ${pageSizeNum} OFFSET ${offset}
    `;

    const list = await executeQuery(dataSql, params);

    res.json({
      success: true,
      data: {
        list,
        pagination: {
          current: pageNum,
          pageSize: pageSizeNum,
          total,
          pages: Math.ceil(total / pageSizeNum),
        },
      },
      message: '获取对话会话列表成功',
    });
  } catch (error) {
    console.error('获取对话会话列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取对话会话列表失败: ' + error.message,
    });
  }
});

// 获取单条对话会话
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      `SELECT id, userId, roleId, startTime, endTime, duration, messageCount, avgEmotion, emotionChange, topics, satisfaction, status
       FROM Session WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '会话不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取对话会话详情成功' });
  } catch (error) {
    console.error('获取对话会话详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取对话会话详情失败: ' + error.message,
    });
  }
});

// 新增对话会话
router.post('/', async (req, res) => {
  try {
    const { userId, roleId, startTime, endTime, duration, messageCount, avgEmotion, emotionChange, topics, satisfaction, status } = req.body;
    
    if (!userId || !roleId) {
      return res.status(400).json({
        success: false,
        message: '用户ID和角色ID为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Session (userId, roleId, startTime, endTime, duration, messageCount, avgEmotion, emotionChange, topics, satisfaction, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      parseInt(roleId),
      startTime || new Date().toISOString().slice(0, 19).replace('T', ' '),
      endTime || null,
      duration || null,
      messageCount || 0,
      avgEmotion || null,
      emotionChange || null,
      topics || null,
      satisfaction || null,
      status || 'ongoing'
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增对话会话成功',
    });
  } catch (error) {
    console.error('新增对话会话失败:', error);
    res.status(500).json({
      success: false,
      message: '新增对话会话失败: ' + error.message,
    });
  }
});

// 更新对话会话
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, roleId, startTime, endTime, duration, messageCount, avgEmotion, emotionChange, topics, satisfaction, status } = req.body;
    
    if (!userId || !roleId) {
      return res.status(400).json({
        success: false,
        message: '用户ID和角色ID为必填项',
      });
    }
    
    const sql = `
      UPDATE Session
      SET userId = ?, roleId = ?, startTime = ?, endTime = ?, duration = ?, messageCount = ?, avgEmotion = ?, emotionChange = ?, topics = ?, satisfaction = ?, status = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      parseInt(roleId),
      startTime || new Date().toISOString().slice(0, 19).replace('T', ' '),
      endTime || null,
      duration || null,
      messageCount || 0,
      avgEmotion || null,
      emotionChange || null,
      topics || null,
      satisfaction || null,
      status || 'ongoing',
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '对话会话不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新对话会话成功',
    });
  } catch (error) {
    console.error('更新对话会话失败:', error);
    res.status(500).json({
      success: false,
      message: '更新对话会话失败: ' + error.message,
    });
  }
});

// 删除对话会话
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Session WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '对话会话不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除对话会话成功',
    });
  } catch (error) {
    console.error('删除对话会话失败:', error);
    res.status(500).json({
      success: false,
      message: '删除对话会话失败: ' + error.message,
    });
  }
});

module.exports = router;

