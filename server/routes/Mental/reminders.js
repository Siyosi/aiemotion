const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取提醒任务列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
      type,
      status,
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

    if (status) {
      whereConditions.push('status = ?');
      params.push(status);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Reminder ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const dataSql = `
      SELECT id, userId, type, title, content, frequency, remindTime, status, completeTimes, createTime
      FROM Reminder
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
      message: '获取提醒任务列表成功',
    });
  } catch (error) {
    console.error('获取提醒任务列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取提醒任务列表失败: ' + error.message,
    });
  }
});

// 获取单个提醒任务
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT id, userId, type, title, content, frequency, remindTime, status, completeTimes, createTime
      FROM Reminder
      WHERE id = ?
    `;
    
    const rows = await executeQuery(sql, [parseInt(id)]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '提醒任务不存在',
      });
    }
    
    res.json({
      success: true,
      data: rows[0],
      message: '获取提醒任务成功',
    });
  } catch (error) {
    console.error('获取提醒任务失败:', error);
    res.status(500).json({
      success: false,
      message: '获取提醒任务失败: ' + error.message,
    });
  }
});

// 新增提醒任务
router.post('/', async (req, res) => {
  try {
    const { userId, type, title, content, frequency, remindTime, status, completeTimes } = req.body;
    
    if (!userId || !title) {
      return res.status(400).json({
        success: false,
        message: '用户ID和标题为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Reminder (userId, type, title, content, frequency, remindTime, status, completeTimes, createTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      type || null,
      title,
      content || null,
      frequency || null,
      remindTime || null,
      status || 'active',
      completeTimes || 0,
      new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增提醒任务成功',
    });
  } catch (error) {
    console.error('新增提醒任务失败:', error);
    res.status(500).json({
      success: false,
      message: '新增提醒任务失败: ' + error.message,
    });
  }
});

// 更新提醒任务
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, type, title, content, frequency, remindTime, status, completeTimes } = req.body;
    
    if (!userId || !title) {
      return res.status(400).json({
        success: false,
        message: '用户ID和标题为必填项',
      });
    }
    
    const sql = `
      UPDATE Reminder
      SET userId = ?, type = ?, title = ?, content = ?, frequency = ?, remindTime = ?, status = ?, completeTimes = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      type || null,
      title,
      content || null,
      frequency || null,
      remindTime || null,
      status || 'active',
      completeTimes || 0,
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '提醒任务不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新提醒任务成功',
    });
  } catch (error) {
    console.error('更新提醒任务失败:', error);
    res.status(500).json({
      success: false,
      message: '更新提醒任务失败: ' + error.message,
    });
  }
});

// 删除提醒任务
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Reminder WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '提醒任务不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除提醒任务成功',
    });
  } catch (error) {
    console.error('删除提醒任务失败:', error);
    res.status(500).json({
      success: false,
      message: '删除提醒任务失败: ' + error.message,
    });
  }
});

module.exports = router;

