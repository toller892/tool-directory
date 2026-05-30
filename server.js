const express = require('express');
const cors = require('cors');
const path = require('path');
const apiRoutes = require('./src/routes/api');
const { handleMcpRequest } = require('./src/services/mcp');

const app = express();
const PORT = process.env.PORT || 3458;

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.static(path.join(__dirname, 'public')));

// REST API
app.use('/api', apiRoutes);

// MCP JSON-RPC
app.post('/mcp', async (req, res) => {
  try {
    const response = await handleMcpRequest(req.body);
    res.json(response);
  } catch (err) {
    res.status(500).json({ jsonrpc: '2.0', id: req.body?.id || null, error: { code: -32000, message: err.message } });
  }
});

// MCP SSE
const mcpClients = new Map();
app.get('/mcp/sse', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  const clientId = Date.now().toString();
  res.write(`event: endpoint\ndata: /mcp/message?clientId=${clientId}\n\n`);
  mcpClients.set(clientId, res);
  req.on('close', () => mcpClients.delete(clientId));
});

app.post('/mcp/message', async (req, res) => {
  try {
    const response = await handleMcpRequest(req.body);
    const sse = mcpClients.get(req.query.clientId);
    if (sse) sse.write(`event: message\ndata: ${JSON.stringify(response)}\n\n`);
    res.json(response);
  } catch (err) {
    res.status(500).json({ jsonrpc: '2.0', id: req.body?.id || null, error: { code: -32000, message: err.message } });
  }
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.use((err, req, res, next) => {
  res.status(500).json({ success: false, error: err.message });
});

app.listen(PORT, () => {
  console.log(`[Tool Directory] http://localhost:${PORT}`);
  console.log(`  MCP: POST /mcp | SSE: GET /mcp/sse`);
  console.log(`  DB:  ${process.env.DB_PATH || './data/tools.db'}`);
});
