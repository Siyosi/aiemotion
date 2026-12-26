const express = require('express');
const router = express.Router();
const { executeQuery } = require('../../config/database');

// 用户标签关系列表
router.get('/', async (req, res) => {
  try {
    const { userId } = req.query;
    const params = [];
    let whereClause = '';

    if (userId) {
      whereClause = 'WHERE ut.userId = ?';
      params.push(parseInt(userId));
    }

    const sql = `
      SELECT 
        ut.id,
        ut.userId,
        ut.tagId,
        ut.frequency,
        ut.lastUseTime,
        ut.firstUseTime,
        ut.totalDuration,
        ut.avgIntensity,
        t.name AS tagName,
        t.category,
        t.color
      FROM UserTag ut
      LEFT JOIN EmotionTag t ON ut.tagId = t.id
      ${whereClause}
      ORDER BY ut.lastUseTime DESC, ut.id DESC
    `;

    const rows = await executeQuery(sql, params);

    res.json({
      success: true,
      data: rows,
      message: '获取用户情绪标签关系列表成功',
    });
  } catch (error) {
    console.error('获取用户情绪标签关系列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户情绪标签关系列表失败: ' + error.message,
    });
  }
});

// 获取单条用户标签关系
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      `SELECT 
        ut.id,
        ut.userId,
        ut.tagId,
        ut.frequency,
        ut.lastUseTime,
        ut.firstUseTime,
        ut.totalDuration,
        ut.avgIntensity,
        t.name AS tagName,
        t.category,
        t.color
       FROM UserTag ut
       LEFT JOIN EmotionTag t ON ut.tagId = t.id
       WHERE ut.id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '用户标签关系不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取用户标签关系成功' });
  } catch (error) {
    console.error('获取用户标签关系失败:', error);
    res.status(500).json({
      success: false,
      message: '获取用户标签关系失败: ' + error.message,
    });
  }
});

// 新增用户标签关系
router.post('/', async (req, res) => {
  try {
    const { userId, tagId, frequency, totalDuration, avgIntensity, firstUseTime, lastUseTime } = req.body;

    if (!userId || !tagId) {
      return res.status(400).json({ success: false, message: 'userId 和 tagId 为必填项' });
    }

    const sql = `
      INSERT INTO UserTag (userId, tagId, frequency, totalDuration, avgIntensity, firstUseTime, lastUseTime)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const result = await executeQuery(sql, [
      parseInt(userId),
      parseInt(tagId),
      frequency != null ? frequency : 0,
      totalDuration != null ? totalDuration : 0,
      avgIntensity ?? null,
      firstUseTime ?? null,
      lastUseTime ?? null,
    ]);

    res.status(201).json({
      success: true,
      data: { id: result.insertId },
      message: '创建用户标签关系成功',
    });
  } catch (error) {
    console.error('创建用户标签关系失败:', error);
    res.status(500).json({
      success: false,
      message: '创建用户标签关系失败: ' + error.message,
    });
  }
});

// 更新用户标签关系
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId, tagId, frequency, totalDuration, avgIntensity, firstUseTime, lastUseTime } = req.body;

    const exists = await executeQuery('SELECT * FROM UserTag WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '用户标签关系不存在' });
    }

    const current = exists[0];

    const sql = `
      UPDATE UserTag
      SET userId = ?, tagId = ?, frequency = ?, totalDuration = ?, avgIntensity = ?, firstUseTime = ?, lastUseTime = ?
      WHERE id = ?
    `;

    await executeQuery(sql, [
      userId ? parseInt(userId) : current.userId,
      tagId ? parseInt(tagId) : current.tagId,
      frequency != null ? frequency : current.frequency,
      totalDuration != null ? totalDuration : current.totalDuration,
      avgIntensity ?? current.avgIntensity,
      firstUseTime ?? current.firstUseTime,
      lastUseTime ?? current.lastUseTime,
      id,
    ]);

    res.json({ success: true, message: '更新用户标签关系成功' });
  } catch (error) {
    console.error('更新用户标签关系失败:', error);
    res.status(500).json({
      success: false,
      message: '更新用户标签关系失败: ' + error.message,
    });
  }
});

// 删除用户标签关系
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const exists = await executeQuery('SELECT id FROM UserTag WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '用户标签关系不存在' });
    }

    await executeQuery('DELETE FROM UserTag WHERE id = ?', [id]);

    res.json({ success: true, message: '删除用户标签关系成功' });
  } catch (error) {
    console.error('删除用户标签关系失败:', error);
    res.status(500).json({
      success: false,
      message: '删除用户标签关系失败: ' + error.message,
    });
  }
});

module.exports = router;
