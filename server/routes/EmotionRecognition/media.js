const express = require('express');
const router = express.Router();
const { executeQuery } = require('../../config/database');

// 多模态数据列表
router.get('/', async (req, res) => {
  try {
    const { page = 1, pageSize = 20, emotionId, mediaType } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const pageSizeNum = Math.min(100, Math.max(1, parseInt(pageSize) || 20));

    const whereConditions = [];
    const params = [];

    if (emotionId) {
      whereConditions.push('emotionId = ?');
      params.push(parseInt(emotionId));
    }

    if (mediaType) {
      whereConditions.push('mediaType = ?');
      params.push(mediaType);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Media ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;
    const dataSql = `
      SELECT id, emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus, createTime
      FROM Media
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
      message: '获取多模态数据列表成功',
    });
  } catch (error) {
    console.error('获取多模态数据列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取多模态数据列表失败: ' + error.message,
    });
  }
});

// 获取单条多模态数据
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      `SELECT id, emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus, createTime
       FROM Media WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '多模态数据不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取多模态数据成功' });
  } catch (error) {
    console.error('获取多模态数据失败:', error);
    res.status(500).json({
      success: false,
      message: '获取多模态数据失败: ' + error.message,
    });
  }
});

// 新增多模态数据
router.post('/', async (req, res) => {
  try {
    const { emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus } = req.body;

    if (!emotionId || !mediaType) {
      return res.status(400).json({ success: false, message: 'emotionId 和 mediaType 为必填项' });
    }

    const sql = `
      INSERT INTO Media (emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const insertResult = await executeQuery(sql, [
      parseInt(emotionId),
      mediaType,
      content ?? null,
      fileUrl ?? null,
      fileSize ?? null,
      duration ?? null,
      result ? JSON.stringify(result) : null,
      processStatus ?? 'pending',
    ]);

    res.status(201).json({
      success: true,
      data: { id: insertResult.insertId },
      message: '创建多模态数据成功',
    });
  } catch (error) {
    console.error('创建多模态数据失败:', error);
    res.status(500).json({
      success: false,
      message: '创建多模态数据失败: ' + error.message,
    });
  }
});

// 更新多模态数据
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { emotionId, mediaType, content, fileUrl, fileSize, duration, result, processStatus } = req.body;

    const exists = await executeQuery('SELECT * FROM Media WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '多模态数据不存在' });
    }

    const current = exists[0];

    const sql = `
      UPDATE Media
      SET emotionId = ?, mediaType = ?, content = ?, fileUrl = ?, fileSize = ?, duration = ?, result = ?, processStatus = ?
      WHERE id = ?
    `;

    await executeQuery(sql, [
      emotionId ? parseInt(emotionId) : current.emotionId,
      mediaType ?? current.mediaType,
      content ?? current.content,
      fileUrl ?? current.fileUrl,
      fileSize ?? current.fileSize,
      duration ?? current.duration,
      result ? JSON.stringify(result) : current.result,
      processStatus ?? current.processStatus,
      id,
    ]);

    res.json({ success: true, message: '更新多模态数据成功' });
  } catch (error) {
    console.error('更新多模态数据失败:', error);
    res.status(500).json({
      success: false,
      message: '更新多模态数据失败: ' + error.message,
    });
  }
});

// 删除多模态数据
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const exists = await executeQuery('SELECT id FROM Media WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '多模态数据不存在' });
    }

    await executeQuery('DELETE FROM Media WHERE id = ?', [id]);

    res.json({ success: true, message: '删除多模态数据成功' });
  } catch (error) {
    console.error('删除多模态数据失败:', error);
    res.status(500).json({
      success: false,
      message: '删除多模态数据失败: ' + error.message,
    });
  }
});

module.exports = router;
