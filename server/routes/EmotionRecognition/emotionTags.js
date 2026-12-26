const express = require('express');
const router = express.Router();
const { executeQuery } = require('../../config/database');

// 获取情绪标签列表
router.get('/', async (req, res) => {
  try {
    const rows = await executeQuery(
      `SELECT id, name, category, color, icon, useCount, description, isActive, sortOrder, createTime, updateTime
       FROM EmotionTag
       ORDER BY sortOrder ASC, useCount DESC, id ASC`
    );

    res.json({
      success: true,
      data: rows,
      message: '获取情绪标签列表成功',
    });
  } catch (error) {
    console.error('获取情绪标签列表失败:', error);
    res.status(500).json({
      success: false,
      message: '获取情绪标签列表失败: ' + error.message,
    });
  }
});

// 获取单个标签
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await executeQuery(
      `SELECT id, name, category, color, icon, useCount, description, isActive, sortOrder, createTime, updateTime
       FROM EmotionTag WHERE id = ?`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: '情绪标签不存在' });
    }

    res.json({ success: true, data: rows[0], message: '获取情绪标签成功' });
  } catch (error) {
    console.error('获取情绪标签失败:', error);
    res.status(500).json({
      success: false,
      message: '获取情绪标签失败: ' + error.message,
    });
  }
});

// 新增情绪标签
router.post('/', async (req, res) => {
  try {
    const { name, category, color, icon, description, isActive, sortOrder } = req.body;

    if (!name) {
      return res.status(400).json({ success: false, message: '标签名称不能为空' });
    }

    const exists = await executeQuery('SELECT id FROM EmotionTag WHERE name = ?', [name]);
    if (exists.length) {
      return res.status(400).json({ success: false, message: '标签名称已存在' });
    }

    const sql = `
      INSERT INTO EmotionTag (name, category, color, icon, useCount, description, isActive, sortOrder)
      VALUES (?, ?, ?, ?, 0, ?, ?, ?)
    `;

    const result = await executeQuery(sql, [
      name,
      category ?? null,
      color ?? null,
      icon ?? null,
      description ?? null,
      isActive != null ? !!isActive : true,
      sortOrder != null ? sortOrder : 0,
    ]);

    res.status(201).json({
      success: true,
      data: { id: result.insertId },
      message: '创建情绪标签成功',
    });
  } catch (error) {
    console.error('创建情绪标签失败:', error);
    res.status(500).json({
      success: false,
      message: '创建情绪标签失败: ' + error.message,
    });
  }
});

// 更新情绪标签
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, color, icon, useCount, description, isActive, sortOrder } = req.body;

    const exists = await executeQuery('SELECT * FROM EmotionTag WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '情绪标签不存在' });
    }

    const current = exists[0];

    // 如果修改了名称，需要校验是否重复
    if (name && name !== current.name) {
      const dup = await executeQuery('SELECT id FROM EmotionTag WHERE name = ? AND id <> ?', [name, id]);
      if (dup.length) {
        return res.status(400).json({ success: false, message: '标签名称已存在' });
      }
    }

    const sql = `
      UPDATE EmotionTag
      SET name = ?, category = ?, color = ?, icon = ?, useCount = ?, description = ?, isActive = ?, sortOrder = ?
      WHERE id = ?
    `;

    await executeQuery(sql, [
      name ?? current.name,
      category ?? current.category,
      color ?? current.color,
      icon ?? current.icon,
      useCount != null ? useCount : current.useCount,
      description ?? current.description,
      isActive != null ? !!isActive : !!current.isActive,
      sortOrder != null ? sortOrder : current.sortOrder,
      id,
    ]);

    res.json({ success: true, message: '更新情绪标签成功' });
  } catch (error) {
    console.error('更新情绪标签失败:', error);
    res.status(500).json({
      success: false,
      message: '更新情绪标签失败: ' + error.message,
    });
  }
});

// 删除情绪标签
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const exists = await executeQuery('SELECT id FROM EmotionTag WHERE id = ?', [id]);
    if (!exists.length) {
      return res.status(404).json({ success: false, message: '情绪标签不存在' });
    }

    // 检查是否被 UserTag 引用
    const refRows = await executeQuery('SELECT COUNT(*) AS count FROM UserTag WHERE tagId = ?', [id]);
    if (refRows[0]?.count > 0) {
      return res.status(400).json({
        success: false,
        message: '该标签已被用户标签关系引用，无法删除',
      });
    }

    await executeQuery('DELETE FROM EmotionTag WHERE id = ?', [id]);

    res.json({ success: true, message: '删除情绪标签成功' });
  } catch (error) {
    console.error('删除情绪标签失败:', error);
    res.status(500).json({
      success: false,
      message: '删除情绪标签失败: ' + error.message,
    });
  }
});

// 获取情绪标签统计数据
router.get('/stats/summary', async (req, res) => {
  try {
    // 标签总数
    const totalRows = await executeQuery('SELECT COUNT(*) AS total FROM EmotionTag');
    const totalTags = totalRows[0]?.total || 0;

    // 活跃标签数
    const activeRows = await executeQuery('SELECT COUNT(*) AS active FROM EmotionTag WHERE isActive = 1');
    const activeTags = activeRows[0]?.active || 0;

    // 总使用次数
    const useRows = await executeQuery('SELECT SUM(useCount) AS totalUse FROM EmotionTag');
    const totalUseCount = useRows[0]?.totalUse || 0;

    // 分类统计
    const categoryRows = await executeQuery(
      'SELECT category, COUNT(*) AS count FROM EmotionTag WHERE category IS NOT NULL GROUP BY category'
    );
    const categories = {};
    categoryRows.forEach(row => {
      categories[row.category] = row.count;
    });

    res.json({
      success: true,
      data: {
        totalTags,
        activeTags,
        totalUseCount,
        categories,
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

module.exports = router;
