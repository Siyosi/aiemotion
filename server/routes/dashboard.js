const express = require('express');
const router = express.Router();
const { executeQuery } = require('../config/database');

router.get('/overview', async (req, res) => {
  try {
    const emotionCount = await executeQuery('SELECT COUNT(*) as count FROM Emotion');
    const userCount = await executeQuery('SELECT COUNT(DISTINCT userId) as count FROM Emotion');
    const mediaCount = await executeQuery('SELECT COUNT(*) as count FROM Media');
    const tagCount = await executeQuery('SELECT COUNT(*) as count FROM EmotionTag WHERE isActive = 1');
    
    const todayEmotions = await executeQuery(
      'SELECT COUNT(*) as count FROM Emotion WHERE DATE(recordTime) = CURDATE()'
    );
    
    const avgIntensity = await executeQuery(
      'SELECT AVG(intensity) as avg FROM Emotion WHERE intensity IS NOT NULL'
    );
    
    const avgIntensityValue = avgIntensity[0]?.avg != null ? Number(avgIntensity[0].avg) : 0;
    
    res.json({
      success: true,
      data: {
        totalEmotions: Number(emotionCount[0]?.count) || 0,
        totalUsers: Number(userCount[0]?.count) || 0,
        totalMedia: Number(mediaCount[0]?.count) || 0,
        totalTags: Number(tagCount[0]?.count) || 0,
        todayEmotions: Number(todayEmotions[0]?.count) || 0,
        avgIntensity: isNaN(avgIntensityValue) ? 0 : parseFloat(avgIntensityValue.toFixed(1))
      }
    });
  } catch (error) {
    console.error('获取概览数据失败:', error);
    res.status(500).json({ success: false, message: '获取概览数据失败: ' + error.message });
  }
});

router.get('/emotion-distribution', async (req, res) => {
  try {
    const results = await executeQuery(
      'SELECT type, COUNT(*) as count FROM Emotion GROUP BY type ORDER BY count DESC LIMIT 10'
    );
    
    res.json({
      success: true,
      data: results.map(row => ({
        type: row.type,
        count: Number(row.count) || 0
      }))
    });
  } catch (error) {
    console.error('获取情绪分布失败:', error);
    res.status(500).json({ success: false, message: '获取情绪分布失败: ' + error.message });
  }
});

router.get('/emotion-trend', async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT 
        DATE(recordTime) as date,
        COUNT(*) as count,
        AVG(intensity) as avgIntensity
      FROM Emotion 
      WHERE recordTime >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
      GROUP BY DATE(recordTime)
      ORDER BY date ASC
    `);
    
    res.json({
      success: true,
      data: results.map(row => ({
        date: row.date,
        count: Number(row.count) || 0,
        avgIntensity: row.avgIntensity != null ? Number(row.avgIntensity) : 0
      }))
    });
  } catch (error) {
    console.error('获取情绪趋势失败:', error);
    res.status(500).json({ success: false, message: '获取情绪趋势失败: ' + error.message });
  }
});

router.get('/media-stats', async (req, res) => {
  try {
    const results = await executeQuery(
      'SELECT mediaType, COUNT(*) as count FROM Media GROUP BY mediaType'
    );
    
    res.json({
      success: true,
      data: results.map(row => ({
        mediaType: row.mediaType,
        count: Number(row.count) || 0
      }))
    });
  } catch (error) {
    console.error('获取媒体统计失败:', error);
    res.status(500).json({ success: false, message: '获取媒体统计失败: ' + error.message });
  }
});

router.get('/top-tags', async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT 
        et.id,
        et.name,
        et.color,
        COALESCE(SUM(ut.frequency), 0) as useCount
      FROM EmotionTag et
      LEFT JOIN UserTag ut ON et.id = ut.tagId
      WHERE et.isActive = 1
      GROUP BY et.id, et.name, et.color
      ORDER BY useCount DESC
      LIMIT 8
    `);
    
    res.json({
      success: true,
      data: results.map(row => ({
        id: row.id,
        name: row.name,
        color: row.color,
        useCount: Number(row.useCount) || 0
      }))
    });
  } catch (error) {
    console.error('获取热门标签失败:', error);
    res.status(500).json({ success: false, message: '获取热门标签失败: ' + error.message });
  }
});

router.get('/recent-activities', async (req, res) => {
  try {
    const results = await executeQuery(`
      SELECT 
        id,
        userId,
        type,
        intensity,
        recordTime
      FROM Emotion
      ORDER BY recordTime DESC
      LIMIT 10
    `);
    
    res.json({
      success: true,
      data: results.map(row => ({
        id: row.id,
        userId: row.userId,
        type: row.type,
        intensity: row.intensity != null ? Number(row.intensity) : 0,
        recordTime: row.recordTime
      }))
    });
  } catch (error) {
    console.error('获取最近活动失败:', error);
    res.status(500).json({ success: false, message: '获取最近活动失败: ' + error.message });
  }
});

module.exports = router;
