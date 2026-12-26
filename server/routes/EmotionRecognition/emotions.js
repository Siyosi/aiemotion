const express = require('express');
const router = express.Router();
const { executeQuery } = require('../../config/database');

// 获取情绪记录列表（分页+筛选）
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      pageSize = 20,
      userId,
      type,
      startTime,
      endTime,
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

    if (startTime) {
      whereConditions.push('recordTime >= ?');
      params.push(startTime);
    }

    if (endTime) {
      whereConditions.push('recordTime <= ?');
      params.push(endTime);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const countSql = `SELECT COUNT(*) AS total FROM Emotion ${whereClause}`;
    const countRows = await executeQuery(countSql, params);
    const total = countRows[0]?.total || 0;

    const offset = (pageNum - 1) * pageSizeNum;
    const dataSql = `
      SELECT id, userId, type, intensity, confidence, triggers, context, location, weather, recordTime
      FROM Emotion
      ${whereClause}
      ORDER BY recordTime DESC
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
      message: '获取情绪记录列表成功',
    });
  } catch (error) {
    console.error('获取情绪记录列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取情绪记录列表失败: ' + error.message,
    });
  }
});

// 获取情绪统计数据（必须在 /:id 之前定义）
router.get('/stats/summary', async (req, res) => {
  try {
    // 总记录数
    const totalRows = await executeQuery('SELECT COUNT(*) AS total FROM Emotion');
    const total = Number(totalRows[0]?.total) || 0;

    // 今日记录数
    const todayRows = await executeQuery(
      'SELECT COUNT(*) AS today FROM Emotion WHERE DATE(recordTime) = CURDATE()'
    );
    const today = Number(todayRows[0]?.today) || 0;

    // 平均强度
    const avgRows = await executeQuery('SELECT AVG(intensity) AS avgIntensity FROM Emotion WHERE intensity IS NOT NULL');
    const avgIntensityRaw = avgRows[0]?.avgIntensity;
    const avgIntensity = avgIntensityRaw != null ? Number(avgIntensityRaw) : 0;

    // 平均置信度
    const confRows = await executeQuery('SELECT AVG(confidence) AS avgConfidence FROM Emotion WHERE confidence IS NOT NULL');
    const avgConfidenceRaw = confRows[0]?.avgConfidence;
    const avgConfidence = avgConfidenceRaw != null ? Number(avgConfidenceRaw) : 0;

    // 情绪类型分布
    const typeRows = await executeQuery(
      'SELECT type, COUNT(*) AS count FROM Emotion GROUP BY type ORDER BY count DESC'
    );
    const typeDistribution = {};
    typeRows.forEach(row => {
      typeDistribution[row.type] = row.count;
    });

    res.json({
      success: true,
      data: {
        total,
        today,
        avgIntensity: isNaN(avgIntensity) ? 0 : parseFloat(avgIntensity.toFixed(2)),
        avgConfidence: isNaN(avgConfidence) ? 0 : parseFloat(avgConfidence.toFixed(2)),
        typeDistribution,
      },
      message: '获取统计数据成功',
    });
  } catch (error) {
    console.error('获取统计数据失败:', error);
    res.status(500).json({
      success: false,
      message: '获取统计数据失败: ' + error.message,
    });
  }
});

// 获取单条情绪记录
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      `SELECT id, userId, type, intensity, confidence, triggers, context, location, weather, recordTime
       FROM Emotion WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '情绪记录不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取情绪记录成功' });
  } catch (error) {
    console.error('获取情绪记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取情绪记录失败: ' + error.message,
    });
  }
});

// 新增情绪记录
router.post('/', async (req, res) => {
  try {
    const { userId, type, intensity, confidence, triggers, context, location, weather, recordTime } = req.body;

    if (!userId || !type) {
      return res.status(400).json({ success: false, message: 'userId 和 type 为必填项' });
    }

    const sql = `
      INSERT INTO Emotion (userId, type, intensity, confidence, triggers, context, location, weather, recordTime)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(sql, [
      parseInt(userId),
      type,
      intensity ?? null,
      confidence ?? null,
      triggers ?? null,
      context ?? null,
      location ?? null,
      weather ?? null,
      recordTime ?? null,
    ]);

    res.status(201).json({
      success: true,
      data: { id: result.insertId },
      message: '创建情绪记录成功',
    });
  } catch (error) {
    console.error('创建情绪记录失败:', error);
    res.status(500).json({
      success: false,
      message: '创建情绪记录失败: ' + error.message,
    });
  }
});

// 更新情绪记录
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, type, intensity, confidence, triggers, context, location, weather, recordTime } = req.body;

    const exists = await executeQuery('SELECT id FROM Emotion WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '情绪记录不存在' });
    }

    const sql = `
      UPDATE Emotion
      SET userId = ?, type = ?, intensity = ?, confidence = ?, triggers = ?, context = ?, location = ?, weather = ?, recordTime = ?
      WHERE id = ?
    `;

    await executeQuery(sql, [
      userId ? parseInt(userId) : exists[0].userId,
      type ?? exists[0].type,
      intensity ?? null,
      confidence ?? null,
      triggers ?? null,
      context ?? null,
      location ?? null,
      weather ?? null,
      recordTime ?? null,
      id,
    ]);

    res.json({ success: true, message: '更新情绪记录成功' });
  } catch (error) {
    console.error('更新情绪记录失败:', error);
    res.status(500).json({
      success: false,
      message: '更新情绪记录失败: ' + error.message,
    });
  }
});

// 删除情绪记录
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const exists = await executeQuery('SELECT id FROM Emotion WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '情绪记录不存在' });
    }

    // 可选：检查 Media 是否有关联记录
    const mediaCountRows = await executeQuery('SELECT COUNT(*) AS count FROM Media WHERE emotionId = ?', [id]);
    if (mediaCountRows[0]?.count > 0) {
      return res.status(400).json({
        success: false,
        message: '该情绪记录存在关联的多模态数据，无法删除',
      });
    }

    await executeQuery('DELETE FROM Emotion WHERE id = ?', [id]);

    res.json({ success: true, message: '删除情绪记录成功' });
  } catch (error) {
    console.error('删除情绪记录失败:', error);
    res.status(500).json({
      success: false,
      message: '删除情绪记录失败: ' + error.message,
    });
  }
});

module.exports = router;
