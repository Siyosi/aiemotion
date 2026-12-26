const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取放松资源列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      type,
      emotion,
      category,
      status,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (type) {
      whereConditions.push('type = ?');
      params.push(type);
    }

    if (emotion) {
      whereConditions.push('emotion = ?');
      params.push(emotion);
    }

    if (category) {
      whereConditions.push('category = ?');
      params.push(category);
    }

    if (status) {
      whereConditions.push('status = ?');
      params.push(status);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Resource ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const dataSql = `
      SELECT id, type, title, cover, url, duration, emotion, category, likeCount, playCount,
             author, tags, difficulty, rating, ratingCount, status, createTime
      FROM Resource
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
      message: '获取放松资源列表成功',
    });
  } catch (error) {
    console.error('获取放松资源列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取放松资源列表失败: ' + error.message,
    });
  }
});

// 获取单个放松资源
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT id, type, title, cover, url, duration, emotion, category, likeCount, playCount,
             author, tags, difficulty, rating, ratingCount, status, createTime, updateTime
      FROM Resource
      WHERE id = ?
    `;
    
    const rows = await executeQuery(sql, [parseInt(id)]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '放松资源不存在',
      });
    }
    
    res.json({
      success: true,
      data: rows[0],
      message: '获取放松资源成功',
    });
  } catch (error) {
    console.error('获取放松资源失败:', error);
    res.status(500).json({
      success: false,
      message: '获取放松资源失败: ' + error.message,
    });
  }
});

// 新增放松资源
router.post('/', async (req, res) => {
  try {
    const { type, title, cover, url, duration, emotion, category, author, tags, difficulty, rating, ratingCount, status } = req.body;
    
    if (!type || !title) {
      return res.status(400).json({
        success: false,
        message: '资源类型和标题为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Resource (type, title, cover, url, duration, emotion, category, likeCount, playCount, author, tags, difficulty, rating, ratingCount, status, createTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      type,
      title,
      cover || null,
      url || null,
      duration || null,
      emotion || null,
      category || null,
      0, // likeCount
      0, // playCount
      author || null,
      tags || null,
      difficulty || 'beginner',
      rating || 0.00,
      ratingCount || 0,
      status || 'published',
      new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增放松资源成功',
    });
  } catch (error) {
    console.error('新增放松资源失败:', error);
    res.status(500).json({
      success: false,
      message: '新增放松资源失败: ' + error.message,
    });
  }
});

// 更新放松资源
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { type, title, cover, url, duration, emotion, category, author, tags, difficulty, rating, ratingCount, status } = req.body;
    
    if (!type || !title) {
      return res.status(400).json({
        success: false,
        message: '资源类型和标题为必填项',
      });
    }
    
    const sql = `
      UPDATE Resource
      SET type = ?, title = ?, cover = ?, url = ?, duration = ?, emotion = ?, category = ?, author = ?, tags = ?, difficulty = ?, rating = ?, ratingCount = ?, status = ?, updateTime = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      type,
      title,
      cover || null,
      url || null,
      duration || null,
      emotion || null,
      category || null,
      author || null,
      tags || null,
      difficulty || 'beginner',
      rating || 0.00,
      ratingCount || 0,
      status || 'published',
      new Date().toISOString().slice(0, 19).replace('T', ' '),
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '放松资源不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新放松资源成功',
    });
  } catch (error) {
    console.error('更新放松资源失败:', error);
    res.status(500).json({
      success: false,
      message: '更新放松资源失败: ' + error.message,
    });
  }
});

// 删除放松资源
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Resource WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '放松资源不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除放松资源成功',
    });
  } catch (error) {
    console.error('删除放松资源失败:', error);
    res.status(500).json({
      success: false,
      message: '删除放松资源失败: ' + error.message,
    });
  }
});

module.exports = router;

