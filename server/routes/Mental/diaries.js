const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取日记记录列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (userId) {
      whereConditions.push('userId = ?');
      params.push(parseInt(userId));
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Diary ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const dataSql = `
      SELECT id, userId, title, content, emotion, mood, weather, images, tags, isPrivate, wordCount, createTime
      FROM Diary
      ${whereClause}
      ORDER BY createTime DESC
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
      message: '获取日记记录列表成功',
    });
  } catch (error) {
    console.error('获取日记记录列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取日记记录列表失败: ' + error.message,
    });
  }
});

// 获取单个日记记录
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT id, userId, title, content, emotion, mood, weather, images, tags, isPrivate, wordCount, createTime
      FROM Diary
      WHERE id = ?
    `;
    
    const rows = await executeQuery(sql, [parseInt(id)]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '日记记录不存在',
      });
    }
    
    res.json({
      success: true,
      data: rows[0],
      message: '获取日记记录成功',
    });
  } catch (error) {
    console.error('获取日记记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取日记记录失败: ' + error.message,
    });
  }
});

// 新增日记记录
router.post('/', async (req, res) => {
  try {
    const { userId, title, content, emotion, mood, weather, images, tags, isPrivate, wordCount } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: '用户ID为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Diary (userId, title, content, emotion, mood, weather, images, tags, isPrivate, wordCount, createTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      title || null,
      content || null,
      emotion || null,
      mood || null,
      weather || null,
      images || null,
      tags || null,
      isPrivate || false,
      wordCount || 0,
      new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增日记记录成功',
    });
  } catch (error) {
    console.error('新增日记记录失败:', error);
    res.status(500).json({
      success: false,
      message: '新增日记记录失败: ' + error.message,
    });
  }
});

// 更新日记记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, title, content, emotion, mood, weather, images, tags, isPrivate, wordCount } = req.body;
    
    if (!userId) {
      return res.status(400).json({
        success: false,
        message: '用户ID为必填项',
      });
    }
    
    const sql = `
      UPDATE Diary
      SET userId = ?, title = ?, content = ?, emotion = ?, mood = ?, weather = ?, images = ?, tags = ?, isPrivate = ?, wordCount = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      title || null,
      content || null,
      emotion || null,
      mood || null,
      weather || null,
      images || null,
      tags || null,
      isPrivate || false,
      wordCount || 0,
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '日记记录不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新日记记录成功',
    });
  } catch (error) {
    console.error('更新日记记录失败:', error);
    res.status(500).json({
      success: false,
      message: '更新日记记录失败: ' + error.message,
    });
  }
});

// 删除日记记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Diary WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '日记记录不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除日记记录成功',
    });
  } catch (error) {
    console.error('删除日记记录失败:', error);
    res.status(500).json({
      success: false,
      message: '删除日记记录失败: ' + error.message,
    });
  }
});

module.exports = router;

