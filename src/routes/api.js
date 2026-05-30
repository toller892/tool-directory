// REST API 路由
const express = require('express');
const router = express.Router();
const { registerTool, listTools, getTool, getToolStats, deleteTool } = require('../services/tools');

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'tool-directory', version: '1.0.0' });
});

// 统计面板
router.get('/dashboard', async (req, res) => {
  try {
    const result = await getToolStats();
    res.json(result);
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// 注册工具
router.post('/tools', async (req, res) => {
  try {
    const result = await registerTool(req.body);
    if (!result.success) return res.status(400).json(result);
    res.status(201).json(result);
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// 工具列表
router.get('/tools', async (req, res) => {
  try {
    const result = await listTools({
      search: req.query.search,
      category: req.query.category,
      author: req.query.author,
      page: parseInt(req.query.page) || 1,
      limit: parseInt(req.query.limit) || 20,
    });
    res.json(result);
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// 工具详情
router.get('/tools/:id', async (req, res) => {
  try {
    const result = await getTool(req.params.id);
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

// 删除工具
router.delete('/tools/:id', async (req, res) => {
  try {
    const result = await deleteTool(req.params.id);
    if (!result.success) return res.status(404).json(result);
    res.json(result);
  } catch (err) { res.status(500).json({ success: false, error: err.message }); }
});

module.exports = router;
