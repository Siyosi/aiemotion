const express = require('express');
const router = express.Router();
const { executeQuery } = require('../../config/database');

// 情绪趋势列表
router.get('/', async (req, res) => {
  try {
    const { userId, startDate, endDate } = req.query;
    const params = [];
    const whereConditions = [];

    if (userId) {
      whereConditions.push('userId = ?');
      params.push(parseInt(userId));
    }

    if (startDate) {
      whereConditions.push('date >= ?');
      params.push(startDate);
    }

    if (endDate) {
      whereConditions.push('date <= ?');
      params.push(endDate);
    }

    const whereClause = whereConditions.length ? `WHERE ${whereConditions.join(' AND ')}` : '';

    const sql = `
      SELECT id, userId, date, mainEmotion, distribution, stability, peakTime, lowTime, avgIntensity, changeRate
      FROM Trend
      ${whereClause}
      ORDER BY date DESC, id DESC
    `;

    const rows = await executeQuery(sql, params);

    res.json({
      success: true,
      data: rows,
      message: '获取情绪趋势列表成功',
    });
  } catch (error) {
    console.error('获取情绪趋势列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取情绪趋势列表失败: ' + error.message,
    });
  }
});

// 获取单条情绪趋势
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      `SELECT id, userId, date, mainEmotion, distribution, stability, peakTime, lowTime, avgIntensity, changeRate
       FROM Trend WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '情绪趋势记录不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取情绪趋势记录成功' });
  } catch (error) {
    console.error('获取情绪趋势记录失败:', error);
    res.status(500).json({
      success: false,
      message: '获取情绪趋势记录失败: ' + error.message,
    });
  }
});

// 新增情绪趋势
router.post('/', async (req, res) => {
  try {
    const { userId, date, mainEmotion, distribution, stability, peakTime, lowTime, avgIntensity, changeRate } = req.body;

    if (!userId || !date) {
      return res.status(400).json({ success: false, message: 'userId 和 date 为必填项' });
    }

    const sql = `
      INSERT INTO Trend (userId, date, mainEmotion, distribution, stability, peakTime, lowTime, avgIntensity, changeRate)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(sql, [
      parseInt(userId),
      date,
      mainEmotion ?? null,
      distribution ? JSON.stringify(distribution) : null,
      stability ?? null,
      peakTime ?? null,
      lowTime ?? null,
      avgIntensity ?? null,
      changeRate ?? null,
    ]);

    res.status(201).json({
      success: true,
      data: { id: result.insertId },
      message: '创建情绪趋势记录成功',
    });
  } catch (error) {
    console.error('创建情绪趋势记录失败:', error);
    res.status(500).json({
      success: false,
      message: '创建情绪趋势记录失败: ' + error.message,
    });
  }
});

// 更新情绪趋势
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, date, mainEmotion, distribution, stability, peakTime, lowTime, avgIntensity, changeRate } = req.body;

    const exists = await executeQuery('SELECT * FROM Trend WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '情绪趋势记录不存在' });
    }

    const current = exists[0];

    const sql = `
      UPDATE Trend
      SET userId = ?, date = ?, mainEmotion = ?, distribution = ?, stability = ?, peakTime = ?, lowTime = ?, avgIntensity = ?, changeRate = ?
      WHERE id = ?
    `;

    await executeQuery(sql, [
      userId ? parseInt(userId) : current.userId,
      date ?? current.date,
      mainEmotion ?? current.mainEmotion,
      distribution ? JSON.stringify(distribution) : current.distribution,
      stability ?? current.stability,
      peakTime ?? current.peakTime,
      lowTime ?? current.lowTime,
      avgIntensity ?? current.avgIntensity,
      changeRate ?? current.changeRate,
      id,
    ]);

    res.json({ success: true, message: '更新情绪趋势记录成功' });
  } catch (error) {
    console.error('更新情绪趋势记录失败:', error);
    res.status(500).json({
      success: false,
      message: '更新情绪趋势记录失败: ' + error.message,
    });
  }
});

// 删除情绪趋势
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const exists = await executeQuery('SELECT id FROM Trend WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '情绪趋势记录不存在' });
    }

    await executeQuery('DELETE FROM Trend WHERE id = ?', [id]);

    res.json({ success: true, message: '删除情绪趋势记录成功' });
  } catch (error) {
    console.error('删除情绪趋势记录失败:', error);
    res.status(500).json({
      success: false,
      message: '删除情绪趋势记录失败: ' + error.message,
    });
  }
});

module.exports = router;
