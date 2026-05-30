// MCP JSON-RPC 处理器 — 工具目录
const { registerTool, listTools, getTool, getToolStats } = require('./tools');

const MCP_TOOLS = [
  { name: 'register_tool', description: '注册新工具到团队目录。',
    inputSchema: { type: 'object', properties: {
      name: { type: 'string', description: '工具名称' },
      url: { type: 'string', description: '工具链接' },
      description: { type: 'string', description: '简介' },
      author: { type: 'string', description: '作者/用户名' },
      devTime: { type: 'string', description: '开发耗时（如 3天, 2周）' },
      category: { type: 'string', enum: ['cli','web','mcp','lib','other'], description: '分类' },
      tags: { type: 'array', items: { type: 'string' }, description: '标签列表' },
    }, required: ['name','url','author'] } },
  { name: 'list_tools', description: '查询工具列表，支持搜索和筛选。',
    inputSchema: { type: 'object', properties: {
      page: { type: 'number', default: 1 }, pageSize: { type: 'number', default: 20 },
      search: { type: 'string', description: '搜索关键词' },
      category: { type: 'string', enum: ['cli','web','mcp','lib','other'] },
      author: { type: 'string' },
    } } },
  { name: 'get_tool_stats', description: '获取工具目录统计面板数据。',
    inputSchema: { type: 'object', properties: {} } },
  { name: 'get_tool_detail', description: '获取单个工具详情。',
    inputSchema: { type: 'object', properties: {
      id: { type: 'string', description: '工具ID' },
    }, required: ['id'] } },
];

async function handleMcpRequest(request) {
  const { id, method, params } = request;

  if (method === 'tools/list') {
    return { jsonrpc: '2.0', id, result: { tools: MCP_TOOLS } };
  }

  if (method === 'tools/call') {
    const { name, arguments: args } = params;
    let result;
    try {
      switch (name) {
        case 'register_tool':
          result = await registerTool(args);
          break;
        case 'list_tools':
          result = await listTools({
            search: args.search, category: args.category, author: args.author,
            page: args.page || 1, limit: args.pageSize || 20,
          });
          break;
        case 'get_tool_stats':
          result = await getToolStats();
          break;
        case 'get_tool_detail':
          result = await getTool(args.id);
          break;
        default:
          return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown tool: ${name}` } };
      }
      return { jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: JSON.stringify(result, null, 2) }] } };
    } catch (err) {
      return { jsonrpc: '2.0', id, error: { code: -32000, message: err.message } };
    }
  }

  if (method === 'initialize') {
    return { jsonrpc: '2.0', id, result: {
      protocolVersion: '2024-11-05', capabilities: { tools: {} },
      serverInfo: { name: 'tool-directory-mcp', version: '1.0.0' },
    } };
  }

  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Unknown method: ${method}` } };
}

module.exports = { handleMcpRequest, MCP_TOOLS };
