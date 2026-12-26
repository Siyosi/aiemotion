const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取陪伴角色列表（分页+简单筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      type,
      sortField,
      sortOrder,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (type) {
      whereConditions.push('type = ?');
      params.push(type);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Role ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const safeSortField = ['popularity', 'id', 'name'].includes(sortField) ? sortField : 'popularity';
    const safeSortOrder = sortOrder === 'ascend' ? 'ASC' : 'DESC';

    const dataSql = `
      SELECT id, name, type, personality, avatar, voiceStyle, ageRange, gender, description, popularity, isDefault
      FROM Role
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
      message: '获取陪伴角色列表成功',
    });
  } catch (error) {
    console.error('获取陪伴角色列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取陪伴角色列表失败: ' + error.message,
    });
  }
});

// GET /api/roles/:id  单条详情
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      'SELECT id, name, type, personality, avatar, voiceStyle, ageRange, gender, description, popularity, isDefault FROM Role WHERE id = ?',
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '角色不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取陪伴角色详情成功' });
  } catch (error) {
    console.error('获取陪伴角色详情失败:', error);
    res.status(500).json({
      success: false,
      message: '获取陪伴角色详情失败: ' + error.message,
    });
  }
});

// 新增陪伴角色
router.post('/', async (req, res) => {
  try {
    const { name, type, personality, avatar, voiceStyle, ageRange, gender, description, popularity, isDefault } = req.body;
    
    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: '角色名称和类型为必填项',
      });
    }
    
    const sql = `
      INSERT INTO Role (name, type, personality, avatar, voiceStyle, ageRange, gender, description, popularity, isDefault, createTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    const result = await executeQuery(sql, [
      name,
      type,
      personality ? JSON.stringify(personality) : null,
      avatar || null,
      voiceStyle || null,
      ageRange || null,
      gender || null,
      description || null,
      popularity || 0,
      isDefault || false,
      new Date().toISOString().slice(0, 19).replace('T', ' ')
    ]);
    
    res.json({
      success: true,
      data: { id: result.insertId },
      message: '新增陪伴角色成功',
    });
  } catch (error) {
    console.error('新增陪伴角色失败:', error);
    res.status(500).json({
      success: false,
      message: '新增陪伴角色失败: ' + error.message,
    });
  }
});

// 更新陪伴角色
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, personality, avatar, voiceStyle, ageRange, gender, description, popularity, isDefault } = req.body;
    
    if (!name || !type) {
      return res.status(400).json({
        success: false,
        message: '角色名称和类型为必填项',
      });
    }
    
    const sql = `
      UPDATE Role
      SET name = ?, type = ?, personality = ?, avatar = ?, voiceStyle = ?, ageRange = ?, gender = ?, description = ?, popularity = ?, isDefault = ?
      WHERE id = ?
    `;
    
    const result = await executeQuery(sql, [
      name,
      type,
      personality ? JSON.stringify(personality) : null,
      avatar || null,
      voiceStyle || null,
      ageRange || null,
      gender || null,
      description || null,
      popularity || 0,
      isDefault || false,
      parseInt(id)
    ]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '陪伴角色不存在',
      });
    }
    
    res.json({
      success: true,
      message: '更新陪伴角色成功',
    });
  } catch (error) {
    console.error('更新陪伴角色失败:', error);
    res.status(500).json({
      success: false,
      message: '更新陪伴角色失败: ' + error.message,
    });
  }
});

// 删除陪伴角色
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const sql = 'DELETE FROM Role WHERE id = ?';
    const result = await executeQuery(sql, [parseInt(id)]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '陪伴角色不存在',
      });
    }
    
    res.json({
      success: true,
      message: '删除陪伴角色成功',
    });
  } catch (error) {
    console.error('删除陪伴角色失败:', error);
    res.status(500).json({
      success: false,
      message: '删除陪伴角色失败: ' + error.message,
    });
  }
});

module.exports = router;
