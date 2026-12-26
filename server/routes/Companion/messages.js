const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取对话消息列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      sessionId,
      sortField,
      sortOrder,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (sessionId) {
      whereConditions.push('sessionId = ?');
      params.push(parseInt(sessionId));
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Message ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const safeSortField = ['sendTime', 'id'].includes(sortField) ? sortField : 'sendTime';
    const safeSortOrder = sortOrder === 'ascend' ? 'ASC' : 'DESC';

    const dataSql = `
      SELECT id, sessionId, sender, content, emotion, replyTo, mediaUrl, readStatus, likeCount, sendTime
      FROM Message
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
      message: '获取对话消息列表成功',
    });
  } catch (error) {
    console.error('获取对话消息列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取对话消息列表失败: ' + error.message,
    });
  }
});

// 获取单个对话消息
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT id, sessionId, sender, content, emotion, replyTo, mediaUrl, readStatus, likeCount, sendTime
      FROM Message
      WHERE id = ?
    `;
    
    const rows = await executeQuery(sql, [parseInt(id)]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '对话消息不存在',
      });
    }
    
    res.json({
      success: true,
      data: rows[0],
      message: '获取对话消息成功',
    });
  } catch (error) {
    console.error('获取对话消息失败:', error);
    res.status(500).json({
      success: false,
      message: '获取对话消息失败: ' + error.message,
    });
  }
});

// 新增对话消息
router.post('/', async (req, res) => {
  try {
    const { sessionId, sender, content, emotion, replyTo, mediaUrl, readStatus, likeCount } = req.body;
    
    if (!sessionId || !sender || !content) {
      return res.status(400).json({
        success: false,
        message: '会话ID、发送方和内容为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Message (sessionId, sender, content, emotion, replyTo, mediaUrl, readStatus, likeCount, sendTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      parseInt(sessionId),
      sender,
      content,
      emotion || null,
      replyTo ? parseInt(replyTo) : null,
      mediaUrl || null,
      readStatus || false,
      likeCount || 0,
      new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增对话消息成功',
    });
  } catch (error) {
    console.error('新增对话消息失败:', error);
    res.status(500).json({
      success: false,
      message: '新增对话消息失败: ' + error.message,
    });
  }
});

// 更新对话消息
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { sessionId, sender, content, emotion, replyTo, mediaUrl, readStatus, likeCount } = req.body;
    
    if (!sessionId || !sender || !content) {
      return res.status(400).json({
        success: false,
        message: '会话ID、发送方和内容为必填项',
      });
    }
    
    const sql = `
      UPDATE Message
      SET sessionId = ?, sender = ?, content = ?, emotion = ?, replyTo = ?, mediaUrl = ?, readStatus = ?, likeCount = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      parseInt(sessionId),
      sender,
      content,
      emotion || null,
      replyTo ? parseInt(replyTo) : null,
      mediaUrl || null,
      readStatus || false,
      likeCount || 0,
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '对话消息不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新对话消息成功',
    });
  } catch (error) {
    console.error('更新对话消息失败:', error);
    res.status(500).json({
      success: false,
      message: '更新对话消息失败: ' + error.message,
    });
  }
});

// 删除对话消息
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Message WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '对话消息不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除对话消息成功',
    });
  } catch (error) {
    console.error('删除对话消息失败:', error);
    res.status(500).json({
      success: false,
      message: '删除对话消息失败: ' + error.message,
    });
  }
});

module.exports = router;
