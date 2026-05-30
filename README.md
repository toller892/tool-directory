# Tool Directory

团队工具目录 — MCP + Web 双入口。收集和展示团队内部的工具、Skill、MCP Server 等资源。

## 功能

- **Web 仪表盘** — 统计面板、分类分布、贡献排行、最近添加
- **REST API** — 工具 CRUD，搜索筛选，分页
- **MCP Server** — JSON-RPC + SSE 双传输，AI Agent 可直接调用

## 快速开始

```bash
npm install
cp .env.example .env   # 按需修改端口和数据库路径
npm start
```

访问 http://localhost:3458

## API

| 方法   | 路径              | 说明       |
|--------|-------------------|------------|
| GET    | /api/health       | 健康检查   |
| GET    | /api/dashboard    | 统计面板   |
| GET    | /api/tools        | 工具列表   |
| POST   | /api/tools        | 注册工具   |
| GET    | /api/tools/:id    | 工具详情   |
| DELETE | /api/tools/:id    | 删除工具   |

### 查询参数

`GET /api/tools?search=关键词&category=mcp&author=tony&page=1&limit=20`

## MCP

### JSON-RPC（单次请求）

```bash
curl -X POST http://localhost:3458/mcp \
  -H 'Content-Type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'
```

### SSE（持久连接）

```
GET /mcp/sse          → 建立 SSE 连接
POST /mcp/message     → 发送 JSON-RPC 消息
```

### MCP 工具列表

| 工具名           | 说明           |
|------------------|----------------|
| register_tool    | 注册新工具     |
| list_tools       | 查询工具列表   |
| get_tool_detail  | 获取工具详情   |
| get_tool_stats   | 统计面板数据   |

### mcporter 接入

```bash
mcporter config add tool-directory \
  --transport sse \
  --url http://localhost:3458/mcp/sse
```

## 项目结构

```
├── server.js              # Express 入口
├── src/
│   ├── routes/api.js      # REST 路由
│   ├── services/tools.js  # 业务逻辑
│   ├── services/mcp.js    # MCP 协议处理
│   └── models/store.js    # SQLite 存储层
├── public/index.html      # Web 前端（单文件）
├── data/                  # SQLite 数据库（gitignore）
└── .env.example           # 环境变量模板
```

## 技术栈

- Express + better-sqlite3
- MCP JSON-RPC / SSE
- 原生 HTML/CSS/JS（无框架）

## License

MIT
