const express = require('express');
const { executeQuery } = require('../../config/database');

const router = express.Router();

// 获取 AI 模型配置列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      type,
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

    if (status) {
      whereConditions.push('status = ?');
      params.push(status);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Model ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;

    const dataSql = `
      SELECT id, name, type, version, apiUrl, accuracy, responseTime, requestCount, errorCount, status, description, createTime, updateTime
      FROM Model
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
      message: '获取模型配置列表成功',
    });
  } catch (error) {
    console.error('获取模型配置列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取模型配置列表失败: ' + error.message,
    });
  }
});

module.exports = router;

