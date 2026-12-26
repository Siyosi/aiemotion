const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取用户收藏列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
      resourceId,
      isFavorite,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (userId) {
      whereConditions.push('userId = ?');
      params.push(parseInt(userId));
    }

    if (resourceId) {
      whereConditions.push('resourceId = ?');
      params.push(parseInt(resourceId));
    }

    if (typeof isFavorite !== 'undefined') {
      whereConditions.push('isFavorite = ?');
      params.push(isFavorite === 'true' ? 1 : 0);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Collection ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const dataSql = `
      SELECT id, userId, resourceId, note, collectTime, lastViewTime, viewCount, isFavorite, rating
      FROM Collection
      ${whereClause}
      ORDER BY collectTime DESC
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
      message: '获取收藏列表成功',
    });
  } catch (error) {
    console.error('获取收藏列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏列表失败: ' + error.message,
    });
  }
});

// 获取单个收藏记录
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `
      SELECT id, userId, resourceId, note, collectTime, lastViewTime, viewCount, isFavorite, rating
      FROM Collection
      WHERE id = ?
    `;
    
    const rows = await executeQuery(sql, [parseInt(id)]);
    
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: '收藏记录不存在',
      });
    }
    
    res.json({
      success: true,
      data: rows[0],
      message: '获取收藏记录成功',
    });
  } catch (error) {
    console.error('获取收藏记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取收藏记录失败: ' + error.message,
    });
  }
});

// 新增收藏记录
router.post('/', async (req, res) => {
  try {
    const { userId, resourceId, note, rating } = req.body;
    
    if (!userId || !resourceId) {
      return res.status(400).json({
        success: false,
        message: '用户ID和资源ID为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Collection (userId, resourceId, note, collectTime, lastViewTime, viewCount, isFavorite, rating)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      parseInt(resourceId),
      note || null,
      new Date().toISOString().slice(0, 19).replace('T', ' '),
      null, // lastViewTime
      0, // viewCount
      true, // isFavorite
      rating || null
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增收藏记录成功',
    });
  } catch (error) {
    console.error('新增收藏记录失败:', error);
    res.status(500).json({
      success: false,
      message: '新增收藏记录失败: ' + error.message,
    });
  }
});

// 更新收藏记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, resourceId, note, lastViewTime, viewCount, isFavorite, rating } = req.body;
    
    if (!userId || !resourceId) {
      return res.status(400).json({
        success: false,
        message: '用户ID和资源ID为必填项',
      });
    }
    
    const sql = `
      UPDATE Collection
      SET userId = ?, resourceId = ?, note = ?, lastViewTime = ?, viewCount = ?, isFavorite = ?, rating = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      parseInt(userId),
      parseInt(resourceId),
      note || null,
      lastViewTime || null,
      viewCount || 0,
      isFavorite !== undefined ? isFavorite : true,
      rating || null,
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '收藏记录不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新收藏记录成功',
    });
  } catch (error) {
    console.error('更新收藏记录失败:', error);
    res.status(500).json({
      success: false,
      message: '更新收藏记录失败: ' + error.message,
    });
  }
});

// 删除收藏记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Collection WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '收藏记录不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除收藏记录成功',
    });
  } catch (error) {
    console.error('删除收藏记录失败:', error);
    res.status(500).json({
      success: false,
      message: '删除收藏记录失败: ' + error.message,
    });
  }
});

module.exports = router;

