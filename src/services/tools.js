// 工具目录业务逻辑
const { v4: uuidv4 } = require('uuid');
const store = require('../models/store');

const VALID_CATEGORIES = ['cli', 'web', 'mcp', 'lib', 'other'];

async function registerTool({ name, url, description, author, devTime, category, tags }) {
  if (!name || !name.trim()) return { success: false, error: '工具名称不能为空' };
  if (!url || !url.trim()) return { success: false, error: '工具链接不能为空' };
  if (!author || !author.trim()) return { success: false, error: '作者不能为空' };

  // 去重检查
  const existing = store.getToolByUrl(url.trim());
  if (existing) return { success: false, error: `该链接已注册 (工具: ${existing.name})` };

  const cat = VALID_CATEGORIES.includes(category) ? category : 'other';
  const now = new Date().toISOString();
  const id = uuidv4();

  const record = {
    id, name: name.trim(), url: url.trim(),
    description: (description || '').trim(),
    author: author.trim(), devTime: (devTime || '').trim(),
    category: cat, tags: tags || [],
    createdAt: now, updatedAt: now,
  };

  store.insertTool(record);
  return { success: true, data: record };
}

async function listTools(opts = {}) {
  return store.listTools(opts);
}

async function getTool(id) {
  const record = store.getTool(id);
  if (!record) return { success: false, error: '工具不存在' };
  return { success: true, data: record };
}

async function getToolStats() {
  return { success: true, data: store.getStats() };
}

async function deleteTool(id) {
  const record = store.getTool(id);
  if (!record) return { success: false, error: '工具不存在' };
  store.deleteTool(id);
  return { success: true, data: record };
}

module.exports = { registerTool, listTools, getTool, getToolStats, deleteTool };
