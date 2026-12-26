const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取心理评估列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
      type,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (userId) {
      whereConditions.push('userId = ?');
      params.push(parseInt(userId));
    }

    if (type) {
      whereConditions.push('type = ?');
      params.push(type);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Assessment ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const dataSql = `
      SELECT id, userId, type, score, level, questions, suggestion, followUp, testTime
      FROM Assessment
      ${whereClause}
      ORDER BY testTime DESC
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
      message: '获取心理评估列表成功',
    });
  } catch (error) {
    console.error('获取心理评估列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取心理评估列表失败: ' + error.message,
    });
  }
});

// 获取单个心理评估记录
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT id, userId, type, score, level, questions, suggestion, followUp, testTime
      FROM Assessment
      WHERE id = ?
    `;
    
    const rows = await executeQuery(sql, [parseInt(id)]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '心理评估记录不存在',
      });
    }
    
    res.json({
      success: true,
      data: rows[0],
      message: '获取心理评估记录成功',
    });
  } catch (error) {
    console.error('获取心理评估记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取心理评估记录失败: ' + error.message,
    });
  }
});

// 新增心理评估记录
router.post('/', async (req, res) => {
  try {
    const { userId, type, score, level, questions, suggestion, followUp, testTime } = req.body;
    
    if (!userId || !type) {
      return res.status(400).json({
        success: false,
        message: '用户ID和量表类型为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Assessment (userId, type, score, level, questions, suggestion, followUp, testTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      type,
      score || null,
      level || null,
      questions || null,
      suggestion || null,
      followUp || false,
      testTime || new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增心理评估记录成功',
    });
  } catch (error) {
    console.error('新增心理评估记录失败:', error);
    res.status(500).json({
      success: false,
      message: '新增心理评估记录失败: ' + error.message,
    });
  }
});

// 更新心理评估记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, type, score, level, questions, suggestion, followUp, testTime } = req.body;
    
    if (!userId || !type) {
      return res.status(400).json({
        success: false,
        message: '用户ID和量表类型为必填项',
      });
    }
    
    const sql = `
      UPDATE Assessment
      SET userId = ?, type = ?, score = ?, level = ?, questions = ?, suggestion = ?, followUp = ?, testTime = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      type,
      score || null,
      level || null,
      questions || null,
      suggestion || null,
      followUp || false,
      testTime || new Date().toISOString().slice(0, 19).replace('T', ' '),
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '心理评估记录不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新心理评估记录成功',
    });
  } catch (error) {
    console.error('更新心理评估记录失败:', error);
    res.status(500).json({
      success: false,
      message: '更新心理评估记录失败: ' + error.message,
    });
  }
});

// 删除心理评估记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Assessment WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '心理评估记录不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除心理评估记录成功',
    });
  } catch (error) {
    console.error('删除心理评估记录失败:', error);
    res.status(500).json({
      success: false,
      message: '删除心理评估记录失败: ' + error.message,
    });
  }
});

module.exports = router;

